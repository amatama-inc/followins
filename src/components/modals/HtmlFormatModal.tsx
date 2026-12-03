"use client";

import React, { useEffect } from 'react';
import { X, FileWarning, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

interface HtmlFormatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HtmlFormatModal({ isOpen, onClose }: HtmlFormatModalProps) {
  const { language } = useLanguage();
  const isId = language === 'id';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const steps = isId
    ? [
        'Buka Instagram → Pengaturan & Aktivitas → Pusat Akun (Accounts Center).',
        'Pilih "Informasi dan Izin Anda" → "Unduh informasi Anda" → "Unduh atau transfer informasi".',
        'Pilih "Beberapa informasi Anda" → centang "Pengikut dan yang diikuti" (Followers and following).',
        'Pada bagian Format, ubah dari HTML menjadi JSON (Wajib!), lalu buat file dan unduh ZIP baru.',
      ]
    : [
        'Open Instagram → Settings & Activity → Accounts Center.',
        'Tap "Your information and permissions" → "Download your information" → "Download or transfer information".',
        'Select "Some of your information" → check "Followers and following".',
        'Under Format, switch from HTML to JSON (Required!), then create files and download the new ZIP.',
      ];

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="html-format-modal-title"
      data-testid="html-format-modal"
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-6 md:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label={isId ? 'Tutup panduan format JSON' : 'Close JSON format guide'}
          className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
            <FileWarning className="w-6 h-6" />
          </div>
          <div>
            <h3 id="html-format-modal-title" className="text-lg md:text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {isId ? 'Oops! File ZIP Anda Berformat HTML' : 'Oops! Your ZIP File Uses HTML Format'}
            </h3>
            <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400">
              {isId
                ? 'Followins membutuhkan format JSON agar analisis akurat 100%.'
                : 'Followins requires JSON format for 100% accurate analysis.'}
            </p>
          </div>
        </div>

        {/* Visual Comparison: HTML vs JSON */}
        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/30">
            <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold text-xs mb-1.5">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{isId ? 'SALAH (Terdeteksi)' : 'WRONG (Detected)'}</span>
            </div>
            <p className="font-mono text-xs text-zinc-700 dark:text-zinc-300">followers_1.html</p>
            <p className="font-mono text-xs text-zinc-700 dark:text-zinc-300">following.html</p>
          </div>
          <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/30">
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isId ? 'BENAR (Wajib JSON)' : 'CORRECT (JSON Required)'}</span>
            </div>
            <p className="font-mono text-xs text-zinc-700 dark:text-zinc-300">followers_1.json</p>
            <p className="font-mono text-xs text-zinc-700 dark:text-zinc-300">following.json</p>
          </div>
        </div>

        {/* 4 Steps */}
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 mb-5">
          <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
            {isId ? '4 Langkah Singkat Memilih Format JSON di Instagram' : '4 Quick Steps to Select JSON Format on Instagram'}
          </p>
          <ol className="space-y-2.5">
            {steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-zinc-800 dark:hover:bg-teal-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span>{isId ? 'Saya Mengerti, Unggah File JSON' : 'Got It, Upload JSON File'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
