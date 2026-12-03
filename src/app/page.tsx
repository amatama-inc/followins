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

export default function Home() {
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
              {/* Clean Minimalist Hero */}
              <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center px-6 md:px-12 lg:px-[100px] pt-10 pb-12 md:pb-20 gap-8 lg:gap-12">
                {/* Left Column */}
                <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start justify-center relative z-10 text-center lg:text-left lg:pr-4">
                  <h1 className="text-fluid-h1 font-black tracking-tight mb-6 leading-[1.1] animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <span className="text-zinc-900">{t('heroTitle1')}</span>
                    <br />
                    <span className="text-zinc-900">{t('heroTitle2')}</span>
                  </h1>

                  <p className="text-fluid-p text-zinc-600 max-w-xl leading-relaxed mx-auto lg:mx-0 font-light mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
                    {t('heroDesc')}
                  </p>

                  {/* Feature Checklist */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="flex flex-nowrap items-center justify-center lg:justify-start gap-1 sm:gap-2 lg:gap-3 text-xs sm:text-sm font-medium text-zinc-700 w-full"
                  >
                    <div className="flex items-center gap-1 sm:gap-2 bg-white px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-zinc-200 shadow-sm whitespace-nowrap">
                      <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                      <span>{language === 'en' ? 'No Data Stored' : 'Data Aman'}</span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2 bg-white px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-zinc-200 shadow-sm whitespace-nowrap">
                      <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
                      <span>{language === 'en' ? 'Instant Results' : 'Hasil Instan'}</span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2 bg-white px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-zinc-200 shadow-sm whitespace-nowrap">
                      <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 shrink-0" />
                      <span>{language === 'en' ? 'Fully Private' : '100% Privat'}</span>
                    </div>
                  </motion.div>
                </div>

                {/* Right Column */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="w-full lg:w-1/2 flex flex-col items-center lg:items-end justify-center relative z-10 mt-8 lg:mt-0"
                >
                  <div id="upload-section" className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl p-6 md:p-8 shadow-sm relative overflow-hidden scroll-mt-24">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                    <div className="relative z-10">
                      <ZipUploader onFileSelect={handleFile} />

                      <div className="w-full mt-6 text-center">
                        <button
                          type="button"
                          onClick={handleDemo}
                          className="text-xs md:text-sm font-medium tracking-wider text-zinc-400 hover:text-emerald-400 transition-all underline underline-offset-4 decoration-zinc-700 hover:decoration-emerald-400"
                        >
                          {language === 'en' ? "View Live Demo" : "Lihat Contoh Hasil (Demo)"}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {session.hasHistoryForDivider && <hr className="w-full border-zinc-300" />}

              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-[100px]"
              >
                <HistoryWidget onRestore={session.handleRestore} />
              </motion.div>

              <hr className="w-full border-zinc-300" />
              <div className="w-full flex justify-center py-6">
                <DummyAd variant="in-feed" className="!my-0 max-w-full" />
              </div>
              <hr className="w-full border-zinc-300" />

              <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6 }}>
                <HowItWorks />
              </motion.div>

              <hr className="w-full border-zinc-300" />
              <div className="w-full flex justify-center py-6">
                <DummyAd variant="in-feed" className="!my-0 max-w-full" />
              </div>
              <hr className="w-full border-zinc-300" />

              <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6 }}>
                <Features />
              </motion.div>

              <hr className="w-full border-zinc-300" />
              <div className="w-full flex justify-center py-6">
                <DummyAd variant="in-feed" className="!my-0 max-w-full" />
              </div>
              <hr className="w-full border-zinc-300" />

              <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6 }}>
                <PrivacySection />
              </motion.div>

              <div className="w-full flex justify-center py-6">
                <DummyAd variant="in-feed" className="!my-0 max-w-full" />
              </div>
              <hr className="w-full border-zinc-300" />

              <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6 }}>
                <PricingSection />
              </motion.div>

              <hr className="w-full border-zinc-300" />

              <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6 }}>
                <FAQ />
              </motion.div>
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
          <div className="fixed bottom-20 md:bottom-32 right-4 lg:right-6 z-[90] print:hidden flex flex-col gap-4 items-center">
            <a
              href="https://trakteer.id/393foru"
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex items-center justify-center w-14 h-14 bg-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 overflow-hidden"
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
              className="flex items-center justify-center w-14 h-14 bg-emerald-500 text-zinc-950 rounded-full shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] hover:bg-emerald-400 hover:shadow-[0_6px_20px_rgba(16,185,129,0.23)] active:scale-95 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
              aria-label="Tutorial"
            >
              <HelpCircle className="w-6 h-6" aria-hidden="true" />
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
