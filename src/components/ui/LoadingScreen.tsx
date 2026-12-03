"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

import { useLanguage } from '@/i18n/LanguageContext';
import DummyAd from '../shared/DummyAd';

interface LoadingScreenProps {
  isReady?: boolean;
  onContinue?: () => void;
  fastMode?: boolean;
}

export default function LoadingScreen({ isReady = false, onContinue, fastMode = false }: LoadingScreenProps) {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);

  const messages = [
    t('loadingMsg0'),
    t('loadingMsg1'),
    t('loadingMsg2'),
    t('loadingMsg3'),
    t('loadingMsg4'),
    t('loadingMsg5'),
    t('loadingMsg6'),
    t('loadingMsg7'),
    t('loadingMsg8'),
    t('loadingMsg9'),
    t('loadingMsg10'),
    t('loadingMsg11'),
    t('loadingMsg12'),
    t('loadingMsg13'),
    t('loadingMsg14'),
    t('loadingMsg15'),
  ];

  useEffect(() => {
    const tickMs = fastMode ? 80 : 500;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev < messages.length - 1 ? prev + 1 : prev));
    }, tickMs);

    return () => clearInterval(interval);
  }, [messages.length, fastMode]);

  return (
    <div className="w-full max-w-[1200px] mx-auto flex flex-col xl:flex-row gap-6 lg:gap-10 items-center xl:items-start justify-center">

      {/* Tengah: Area Terminal Loading */}
      <div className="flex-1 w-full max-w-2xl flex flex-col gap-6">

        {/* Better Ads Standards: 1 Clean Top Banner */}
        <div className="w-full flex justify-center mb-1">
          <DummyAd variant="in-feed" className="!my-0 max-w-full" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="w-full bg-zinc-950 rounded-xl shadow-2xl overflow-hidden font-mono text-sm sm:text-base border border-zinc-200/20"
        >
          <div className="flex items-center px-4 py-3 bg-zinc-900 border-b border-zinc-800">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            </div>
            <div className="mx-auto text-zinc-400 text-xs font-semibold tracking-wider font-sans">
              {t('terminalTitle')} - Terminal
            </div>
          </div>
          <div
            role="status"
            aria-live="polite"
            aria-busy={!isReady}
            className="p-6 h-72 overflow-y-auto flex flex-col justify-end bg-zinc-950/90 relative custom-scrollbar"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-900/50 via-zinc-950/0 to-transparent pointer-events-none"></div>

            {messages.slice(0, currentIndex + 1).map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-emerald-400 mb-3 flex items-start gap-3 leading-tight z-10"
              >
                <span className="text-zinc-500 mt-0.5 select-none">$</span>
                <span>{msg}</span>
              </motion.div>
            ))}
            <motion.div
              animate={{ opacity: [1, 0] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="w-2.5 h-5 bg-emerald-400 mt-1 ml-6 z-10"
            ></motion.div>
          </div>
        </motion.div>

        {/* Action Area (Outside Terminal) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full flex justify-center"
        >
          <button
            type="button"
            onClick={onContinue}
            disabled={!isReady}
            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-sans font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 ${
              isReady
                ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-lg cursor-pointer'
                : 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 cursor-not-allowed'
            }`}
          >
            {t('continueBtn')}
          </button>
        </motion.div>

        {/* Better Ads Standards: 1 Clean Center Interstitial below terminal */}
        <div className="w-full flex justify-center mt-2 pb-8">
          <DummyAd variant="interstitial" className="!mt-0" />
        </div>

      </div>

      {/* Better Ads Standards: 1 Clean Sidebar Ad on Desktop xl only */}
      <div className="hidden xl:flex flex-col gap-6 w-[300px] shrink-0 sticky top-24">
        <DummyAd variant="sidebar" className="!mt-0 h-[500px]" />
      </div>

    </div>
  );
}
