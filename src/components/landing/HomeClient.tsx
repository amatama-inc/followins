"use client";

import dynamic from 'next/dynamic';
import { ShieldCheck, Zap, Lock, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ZipUploader from '@/components/ui/ZipUploader';
import LoadingScreen from '@/components/ui/LoadingScreen';
import HowItWorks from '@/components/landing/HowItWorks';
import Features from '@/components/landing/Features';
import PrivacySection from '@/components/landing/PrivacySection';
import PricingSection from '@/components/landing/PricingSection';
import FAQ from '@/components/landing/FAQ';
import DummyAd from '@/components/shared/DummyAd';
import HtmlFormatModal from '@/components/modals/HtmlFormatModal';
import { useFollowinsSession } from '@/hooks/useFollowinsSession';
import { useZipAnalysis } from '@/hooks/useZipAnalysis';

const HistoryWidget = dynamic(() => import('@/components/dashboard/HistoryWidget'), { ssr: false });
const DashboardView = dynamic(() => import('@/components/dashboard/DashboardView'));
const PDFDownloadModal = dynamic(
  () => import('@/components/pdf/PDFDownloadModal').then((mod) => mod.PDFDownloadModal),
  { ssr: false }
);

export default function HomeClient() {
  const { t, language } = useLanguage();
  const session = useFollowinsSession();
  const { handleFile, handleDemo } = useZipAnalysis({
    setStatus: session.setStatus,
    setParseCompleted: session.setParseCompleted,
    setIsFastLoading: session.setIsFastLoading,
    setIsDemo: session.setIsDemo,
    setIsHtmlFormatModalOpen: session.setIsHtmlFormatModalOpen,
    setHasHistoryForDivider: session.setHasHistoryForDivider,
    applySessionData: session.applySessionData,
    bumpRefresh: session.bumpRefresh,
  });

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900 font-sans relative">
      <div className="relative z-10 flex flex-col min-h-screen">
        <div className="print:hidden sticky top-0 z-[100]">
          <Header
            showNav={session.status === 'idle'}
            currentUsername={session.result?.ownerUsername || null}
            onSwitchAccount={session.handleSwitchAccount}
            triggerRefresh={session.triggerRefresh}
          />
        </div>

        <main className="flex-1 flex flex-col">
          {session.status === 'idle' && (
            <>
              {/* Editorial Asymmetric Hero */}
              <section
                aria-labelledby="hero-heading"
                className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between px-6 md:px-12 lg:px-[100px] pt-10 pb-16 md:pt-16 md:pb-24 gap-10 lg:gap-14"
              >
                {/* Left Column (7/12) */}
                <div className="w-full lg:w-7/12 flex flex-col items-center lg:items-start justify-center relative z-10 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-zinc-200 text-xs font-mono text-zinc-600 mb-6">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true"></span>
                    <span>{t('privacyBadge')}</span>
                  </div>

                  <h1
                    id="hero-heading"
                    className="text-fluid-h1 font-black tracking-[-0.03em] mb-6 leading-[1.06] max-w-[18ch] animate-in fade-in slide-in-from-bottom-4 duration-500"
                  >
                    <span className="text-zinc-900">{t('heroTitle1')}</span>{' '}
                    <span className="text-zinc-900">{t('heroTitle2')}</span>
                  </h1>

                  <p className="text-fluid-p text-zinc-600 max-w-xl leading-relaxed mx-auto lg:mx-0 font-normal mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
                    {t('heroDesc')}
                  </p>

                  {/* Unified Hairline Proof Strip */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.15 }}
                    className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2.5 text-xs sm:text-sm font-medium text-zinc-700 pt-5 border-t border-zinc-200 w-full max-w-xl"
                  >
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>{language === 'en' ? 'No Data Stored' : 'Data Aman'}</span>
                    </div>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>{language === 'en' ? 'Instant Results' : 'Hasil Instan'}</span>
                    </div>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>{language === 'en' ? 'Fully Private' : '100% Privat'}</span>
                    </div>
                  </motion.div>
                </div>

                {/* Right Column (5/12) */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="w-full lg:w-5/12 flex flex-col items-center lg:items-end justify-center relative z-10"
                >
                  <div id="upload-section" className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-5 md:p-6 relative overflow-hidden scroll-mt-24 ring-1 ring-white/5">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
                    <div className="relative z-10">
                      <ZipUploader onFileSelect={handleFile} />

                      <div className="w-full mt-5 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={handleDemo}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono font-medium tracking-wide text-zinc-300 hover:text-emerald-400 bg-zinc-950/60 hover:bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true"></span>
                          {language === 'en' ? "View Live Demo" : "Lihat Contoh Hasil (Demo)"}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </section>

              <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-[100px]"
              >
                <HistoryWidget onRestore={session.handleRestore} />
              </motion.div>

              <div className="w-full border-t border-zinc-200 bg-white">
                <div className="w-full flex justify-center py-6 px-4">
                  <DummyAd variant="in-feed" className="!my-0 max-w-full" />
                </div>

                <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5 }}>
                  <HowItWorks />
                </motion.div>
              </div>

              <div className="w-full border-t border-zinc-200 bg-zinc-50">
                <div className="w-full flex justify-center pt-8 pb-2 px-4">
                  <DummyAd variant="in-feed" className="!my-0 max-w-full" />
                </div>

                <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5 }}>
                  <Features />
                </motion.div>
              </div>

              <div className="w-full border-t border-zinc-200 bg-white">
                <div className="w-full flex justify-center pt-8 pb-2 px-4">
                  <DummyAd variant="in-feed" className="!my-0 max-w-full" />
                </div>

                <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5 }}>
                  <PrivacySection />
                </motion.div>
              </div>

              <div className="w-full border-t border-zinc-200 bg-zinc-50">
                <div className="w-full flex justify-center pt-8 pb-2 px-4">
                  <DummyAd variant="in-feed" className="!my-0 max-w-full" />
                </div>

                <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5 }}>
                  <PricingSection />
                </motion.div>
              </div>

              <div className="w-full border-t border-zinc-200 bg-white">
                <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5 }}>
                  <FAQ />
                </motion.div>
              </div>
            </>
          )}

          {session.status === 'loading' && (
            <div className="w-full flex justify-center pt-4 pb-8 md:pt-8 md:pb-20 px-6">
              <LoadingScreen
                isReady={session.parseCompleted}
                onContinue={() => session.setStatus('done')}
                fastMode={session.isFastLoading}
              />
            </div>
          )}

          {session.status === 'done' && session.result && (
            <DashboardView
              result={session.result}
              newUnfollowers={session.newUnfollowers}
              kutuLoncat={session.kutuLoncat}
              isFirstScan={session.isFirstScan}
              isDemo={session.isDemo}
              isPremium={session.isPremium}
              accountMode={session.accountMode}
              setAccountMode={session.setAccountMode}
              onBackHome={() => {
                session.setStatus('idle');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenPdfModal={() => session.setIsPdfModalOpen(true)}
              onResetApp={session.resetApp}
              onUnlock={session.handleUnlock}
              onBackupImported={session.bumpRefresh}
            />
          )}
        </main>

        <div className="print:hidden">
          <Footer />
        </div>

        {/* Floating Action Buttons (Global) */}
        {session.status === 'idle' && (
          <div className="fixed bottom-20 md:bottom-28 right-3 md:right-6 z-[90] print:hidden flex flex-col gap-3 items-center">
            <a
              href="https://trakteer.id/393foru"
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-white border border-zinc-200 dark:border-zinc-700 rounded-full shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Support Us"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/coffee.png"
                alt="Trakteer Coffee"
                className="w-full h-full object-cover"
              />
            </a>

            <button
              type="button"
              onClick={() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-emerald-500 text-zinc-950 rounded-full shadow-md hover:bg-emerald-400 active:scale-95 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
              aria-label="Tutorial"
            >
              <HelpCircle className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
            </button>
          </div>
        )}

        <PDFDownloadModal
          isOpen={session.isPdfModalOpen}
          onClose={() => session.setIsPdfModalOpen(false)}
          isPremium={session.isPremium}
          data={session.result}
          language={language as 'en' | 'id'}
        />

        <HtmlFormatModal
          isOpen={session.isHtmlFormatModalOpen}
          onClose={() => session.setIsHtmlFormatModalOpen(false)}
        />
      </div>
    </div>
  );
}
