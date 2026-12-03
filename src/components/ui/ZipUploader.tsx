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
    <div className={`relative w-full max-w-xl mx-auto rounded-xl border text-center transition-all duration-300 overflow-hidden font-mono bg-zinc-950 shadow-2xl ${isDragging ? 'border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]' : 'border-zinc-800 hover:border-emerald-500/30 hover:shadow-[0_0_20px_rgba(16,185,129,0.05)]'}`}>

      {/* Terminal Header */}
      <div className="flex items-center px-4 py-3 bg-zinc-900 border-b border-zinc-800 relative z-20">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-rose-500"></div>
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
        </div>
        <div className="mx-auto text-emerald-500/80 text-xs font-semibold tracking-wider font-sans select-none flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          uploader.sh
        </div>
      </div>

      <div
        className="p-6 md:p-8 relative"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/10 via-zinc-950/0 to-transparent pointer-events-none"></div>

        <input
          type="file"
          accept=".zip"
          onChange={handleChange}
          aria-label={language === 'en' ? 'Upload Instagram ZIP file' : 'Unggah file ZIP Instagram'}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />

        <div className="flex flex-col items-center gap-6 relative z-20 pointer-events-none">
          <div className={`p-4 rounded-xl transition-all duration-300 border ${isDragging ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 scale-110' : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500/80'}`}>
            {isChecking || isVerifyingTurnstile ? (
              <Loader2 size={32} strokeWidth={1.5} className="animate-spin text-emerald-500" />
            ) : (
              <UploadCloud size={32} strokeWidth={1.5} />
            )}
          </div>
          <div>
            <p className="text-fluid-widget-title font-bold text-zinc-200 tracking-tight mb-3 leading-snug">
              {isChecking || isVerifyingTurnstile ? (language === 'en' ? 'Checking security limits...' : 'Mengecek keamanan...') : (
                <>
                  <span className="md:hidden">{language === 'en' ? 'Tap to select your Instagram .zip file' : 'Ketuk untuk pilih file .zip Instagram'}</span>
                  <span className="hidden md:inline">{t('uploadPrompt')}</span>
                </>
              )}
            </p>
            <p className="text-zinc-400 font-light max-w-md mx-auto leading-relaxed text-fluid-sm">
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
