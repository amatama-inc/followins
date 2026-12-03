"use client";

import { useState, useCallback, useRef } from 'react';
import { UploadCloud, Loader2, AlertCircle, X } from 'lucide-react';
import fpPromise from '@fingerprintjs/fingerprintjs';
import { useLanguage } from '@/i18n/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { verifyTurnstileToken } from '@/app/actions/verifyTurnstile';

interface ZipUploaderProps {
  onFileSelect: (file: File) => void;
}

export default function ZipUploader({ onFileSelect }: ZipUploaderProps) {
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [isVerifyingTurnstile, setIsVerifyingTurnstile] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance | null>(null);

  const reportError = useCallback((msg: string) => {
    setInlineError(msg);
    showToast(msg, 'error');
  }, [showToast]);

  const checkLimit = useCallback(async (): Promise<boolean> => {
    try {
      setIsChecking(true);
      const fp = await fpPromise.load();
      const result = await fp.get();
      const visitorId = result.visitorId;

      const storageKey = btoa(`f_limit_${visitorId}`);
      const stored = localStorage.getItem(storageKey);

      const currentMonth = new Date().getMonth();
      let data = { count: 0, month: currentMonth };

      if (stored) {
        try {
          const decoded = atob(stored);
          let unxored = "";
          for (let i = 0; i < decoded.length; i++) {
            unxored += String.fromCharCode(decoded.charCodeAt(i) ^ 42);
          }
          const parsed = JSON.parse(unxored);

          if (parsed.month === currentMonth) {
            data = parsed;
          }
        } catch {
          // Ignore malformed quota record
        }
      }

      if (data.count >= 20) {
        setIsChecking(false);
        reportError(
          language === 'en'
            ? "You have reached the limit of 20 uploads per month for this device."
            : "Anda telah mencapai batas maksimal 20 kali upload per bulan untuk perangkat ini."
        );
        return false;
      }

      data.count += 1;
      const jsonStr = JSON.stringify(data);
      let xored = "";
      for (let i = 0; i < jsonStr.length; i++) {
        xored += String.fromCharCode(jsonStr.charCodeAt(i) ^ 42);
      }
      try {
        localStorage.setItem(storageKey, btoa(xored));
      } catch {
        // Ignore quota error for counter
      }

      setIsChecking(false);
      return true;
    } catch (e) {
      console.error(e);
      setIsChecking(false);
      return true; // Fail open if fingerprint fails
    }
  }, [language, reportError]);

  const processSelectedFile = useCallback(async (file: File) => {
    setInlineError(null);

    if (!turnstileToken) {
      reportError(
        language === 'en'
          ? "Please complete the CAPTCHA verification first."
          : "Harap selesaikan verifikasi CAPTCHA terlebih dahulu."
      );
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      reportError(
        language === 'en'
          ? "File is too large. Maximum size is 100MB."
          : "Ukuran file terlalu besar. Maksimal 100MB."
      );
      return;
    }

    if (!file.name.toLowerCase().endsWith('.zip')) {
      reportError(String(t('uploadError')));
      return;
    }

    setIsVerifyingTurnstile(true);
    const turnstileResult = await verifyTurnstileToken(turnstileToken);
    setIsVerifyingTurnstile(false);

    if (!turnstileResult.success) {
      // Auto-reset Turnstile so user can verify again without refreshing the page
      setTurnstileToken(null);
      turnstileRef.current?.reset();
      reportError(
        language === 'en'
          ? "CAPTCHA verification failed. Please complete the refreshed CAPTCHA and try again."
          : "Verifikasi CAPTCHA gagal. Silakan selesaikan CAPTCHA yang diperbarui lalu coba lagi."
      );
      return;
    }

    const allowed = await checkLimit();
    if (allowed) {
      onFileSelect(file);
    }
  }, [turnstileToken, language, t, reportError, checkLimit, onFileSelect]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processSelectedFile(e.dataTransfer.files[0]);
    }
  }, [processSelectedFile]);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await processSelectedFile(file);
    }
    e.target.value = '';
  };

  return (
    <div className={`relative w-full max-w-xl mx-auto rounded-xl border text-center transition-all duration-300 overflow-hidden font-mono bg-zinc-950 ${isDragging ? 'border-emerald-500/70 shadow-[0_0_28px_rgba(16,185,129,0.18)]' : 'border-zinc-800 hover:border-emerald-500/40'}`}>

      {/* Terminal Header */}
      <div className="flex items-center px-4 py-2.5 bg-zinc-900 border-b border-zinc-800 relative z-20">
        <div className="flex gap-1.5" aria-hidden="true">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/90"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/90"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/90"></div>
        </div>
        <div className="mx-auto text-emerald-400 text-xs font-semibold tracking-wider font-mono select-none flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true"></span>
          uploader.sh
        </div>
        <span className="text-[10px] font-mono text-zinc-500 select-none">.ZIP</span>
      </div>

      <div
        className="p-5 md:p-7 relative"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/10 via-zinc-950/0 to-transparent pointer-events-none"></div>

        <input
          type="file"
          accept=".zip"
          onChange={handleChange}
          aria-label={language === 'en' ? 'Upload Instagram ZIP file' : 'Unggah file ZIP Instagram'}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 focus-visible:outline-none"
        />

        <div className={`flex flex-col items-center gap-5 relative z-20 pointer-events-none rounded-xl border border-dashed p-5 transition-colors ${isDragging ? 'border-emerald-500/60 bg-emerald-500/5' : 'border-zinc-800'}`}>
          <div className={`p-3.5 rounded-xl transition-all duration-300 border ${isDragging ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 scale-105' : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'}`}>
            {isChecking || isVerifyingTurnstile ? (
              <Loader2 size={28} strokeWidth={1.75} className="animate-spin text-emerald-400" aria-hidden="true" />
            ) : (
              <UploadCloud size={28} strokeWidth={1.75} aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="text-base md:text-lg font-bold text-zinc-100 tracking-tight mb-2 leading-snug font-sans">
              {isChecking || isVerifyingTurnstile ? (language === 'en' ? 'Checking security limits...' : 'Mengecek keamanan...') : (
                <>
                  <span className="md:hidden">{language === 'en' ? 'Tap to select your Instagram .zip file' : 'Ketuk untuk pilih file .zip Instagram'}</span>
                  <span className="hidden md:inline">{t('uploadPrompt')}</span>
                </>
              )}
            </p>
            <p className="text-zinc-400 font-sans font-normal max-w-xs mx-auto leading-relaxed text-xs md:text-sm">
              {isChecking || isVerifyingTurnstile ? '' : t('uploadDesc')}
            </p>
          </div>

          {inlineError && (
            <div
              role="alert"
              className="pointer-events-auto w-full max-w-md flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-sans text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="flex-1 leading-relaxed">{inlineError}</span>
              <button
                type="button"
                onClick={() => setInlineError(null)}
                aria-label={language === 'en' ? 'Dismiss error' : 'Tutup pesan error'}
                className="p-0.5 rounded hover:bg-rose-500/20 transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Turnstile Widget */}
          <div className={`mt-2 flex justify-center pointer-events-auto ${turnstileToken ? 'hidden' : ''}`} onClick={(e) => e.stopPropagation()}>
            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAEaSQ1s_octgwSi7"}
              onSuccess={(token) => {
                setTurnstileToken(token);
                setInlineError(null);
              }}
              onExpire={() => setTurnstileToken(null)}
              options={{ theme: 'dark' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
