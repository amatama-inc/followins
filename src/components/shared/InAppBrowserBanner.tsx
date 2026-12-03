"use client";

import { useEffect, useState } from 'react';
import { ExternalLink, X, Copy, Check } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

export default function InAppBrowserBanner() {
  const { language } = useLanguage();
  const [isInApp, setIsInApp] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const ua = navigator.userAgent || '';
    const inAppRegex = /(Instagram|FBAN|FBAV|FB_IAB|TikTok|BytedanceWebview|musical_ly|Line\/)/i;
    if (inAppRegex.test(ua)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsInApp(true);
    }
  }, []);

  if (!isInApp || dismissed) return null;

  const isId = language === 'id';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be restricted in some webviews
    }
  };

  return (
    <div
      role="status"
      className="w-full bg-amber-500/15 border-b border-amber-500/30 text-amber-950 dark:text-amber-100 px-4 py-2.5 text-xs sm:text-sm print:hidden"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <ExternalLink className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <p className="leading-snug">
            {isId ? (
              <>
                <strong>Membuka dari browser dalam aplikasi?</strong> Untuk kelancaran unggah ZIP &amp; unduh PDF, buka tautan ini di <strong>Chrome</strong> atau <strong>Safari</strong> (ketuk menu <code>⋮</code> / <code>⋯</code> → <em>Buka di Browser</em>).
              </>
            ) : (
              <>
                <strong>Using an in-app browser?</strong> For reliable ZIP uploads &amp; PDF downloads, open this page in <strong>Chrome</strong> or <strong>Safari</strong> (tap <code>⋮</code> / <code>⋯</code> → <em>Open in Browser</em>).
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 font-semibold text-xs transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? (isId ? 'Tersalin' : 'Copied') : (isId ? 'Salin Link' : 'Copy Link')}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={isId ? 'Tutup peringatan browser' : 'Dismiss browser notice'}
            className="p-1 rounded-lg hover:bg-amber-500/20 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
