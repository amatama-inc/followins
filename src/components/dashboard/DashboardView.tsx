"use client";

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUp, Globe, Lock, Printer, Zap, Download, Upload, LayoutGrid, BarChart3, Users } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { ParseResult } from '@/utils/instagramParser';
import { exportFollowinsBackup, importFollowinsBackup } from '@/utils/indexedDB';
import DummyAd from '@/components/shared/DummyAd';

const MetricCards = dynamic(() => import('@/components/dashboard/MetricCards'));
const UserTable = dynamic(() => import('@/components/ui/UserTable'));
const GrowthChart = dynamic(() => import('@/components/charts/GrowthChart'));
const RelationshipPieChart = dynamic(() => import('@/components/charts/RelationshipPieChart'));
const CohortChart = dynamic(() => import('@/components/charts/CohortChart'));
const MutualStats = dynamic(() => import('@/components/landing/MutualStats'));
const SeasonalityRadar = dynamic(() => import('@/components/charts/SeasonalityRadar'));
const LoyalFollowers = dynamic(() => import('@/components/landing/LoyalFollowers'));
const AccountHealthRatio = dynamic(() => import('@/components/dashboard/AccountHealthRatio'));
const NewUnfollowersAlert = dynamic(() => import('@/components/dashboard/NewUnfollowersAlert'));
const PendingRequests = dynamic(() => import('@/components/dashboard/PendingRequests'));

interface DashboardViewProps {
  result: ParseResult;
  newUnfollowers: string[];
  kutuLoncat: string[];
  isFirstScan: boolean;
  isDemo: boolean;
  isPremium: boolean;
  accountMode: 'public' | 'private';
  setAccountMode: (mode: 'public' | 'private') => void;
  onBackHome: () => void;
  onOpenPdfModal: () => void;
  onResetApp: () => void;
  onUnlock: () => void;
  onBackupImported: () => void;
}

export default function DashboardView({
  result,
  newUnfollowers,
  kutuLoncat,
  isFirstScan,
  isDemo,
  isPremium,
  accountMode,
  setAccountMode,
  onBackHome,
  onOpenPdfModal,
  onResetApp,
  onUnlock,
  onBackupImported,
}: DashboardViewProps) {
  const { t, language, formatCompactNumber } = useLanguage();
  const { showToast } = useToast();
  const importInputRef = useRef<HTMLInputElement>(null);
  const [activeSection, setActiveSection] = useState<'all' | 'accounts' | 'analytics'>('all');
  const isId = language === 'id';

  const handleExportBackup = async () => {
    try {
      const payload = await exportFollowinsBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `followins-backup-${new Date().toISOString().slice(0, 10)}.followins.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(
        isId ? 'Backup lokal (.followins.json) berhasil diunduh.' : 'Local backup (.followins.json) downloaded.',
        'success'
      );
    } catch {
      showToast(
        isId ? 'Gagal mengekspor backup lokal.' : 'Failed to export local backup.',
        'error'
      );
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const { accountsImported, labelsImported } = await importFollowinsBackup(parsed);
      onBackupImported();
      showToast(
        isId
          ? `Backup dipulihkan: ${accountsImported} akun & ${labelsImported} set label CRM.`
          : `Backup restored: ${accountsImported} accounts & ${labelsImported} CRM label sets.`,
        'success'
      );
    } catch {
      showToast(
        isId
          ? 'File backup tidak valid. Pastikan file berformat .followins.json.'
          : 'Invalid backup file. Please select a valid .followins.json file.',
        'error'
      );
    }
  };

  const mutualsCount = result.followersCount > 0
    ? (result.totalFansCount ? result.followersCount - result.totalFansCount : result.mutuals.length)
    : 0;

  return (
    <div className="w-full px-4 md:px-8 lg:px-[100px] pt-8 pb-12 md:pb-20 max-w-[1400px] mx-auto flex flex-col xl:flex-row gap-6 items-start">
      <div className="flex-1 w-full flex flex-col gap-5 items-center min-w-0">
        <div className="w-full flex flex-wrap gap-3 justify-between items-center mb-1 print:hidden">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2 text-xs sm:text-sm text-zinc-600 hover:text-zinc-900 font-medium transition-colors bg-white px-3.5 py-2 rounded-xl border border-zinc-200 hover:border-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {isId ? 'Kembali ke Beranda' : 'Back to Home'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Local Backup Export / Import (.followins.json) */}
            <input
              ref={importInputRef}
              type="file"
              accept=".json,.followins.json"
              onChange={handleImportBackup}
              className="hidden"
              aria-label={isId ? 'Impor backup lokal' : 'Import local backup'}
            />
            <button
              type="button"
              onClick={handleExportBackup}
              title={isId ? 'Ekspor Backup Lokal (.followins.json)' : 'Export Local Backup (.followins.json)'}
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-white px-3 py-2 rounded-xl border border-zinc-200 hover:border-zinc-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isId ? 'Backup' : 'Backup'}</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title={isId ? 'Impor Backup Lokal (.followins.json)' : 'Import Local Backup (.followins.json)'}
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-white px-3 py-2 rounded-xl border border-zinc-200 hover:border-zinc-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isId ? 'Pulihkan' : 'Restore'}</span>
            </button>

            <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200">
              <button
                type="button"
                aria-pressed={accountMode === 'public'}
                onClick={() => setAccountMode('public')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${accountMode === 'public' ? 'bg-white text-zinc-900 border border-zinc-200' : 'text-zinc-500 hover:text-zinc-800'}`}
              >
                <Globe className="w-3.5 h-3.5 inline mr-1.5" aria-hidden="true" />
                {isId ? 'Mode Publik' : 'Public Mode'}
              </button>
              <button
                type="button"
                aria-pressed={accountMode === 'private'}
                onClick={() => setAccountMode('private')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${accountMode === 'private' ? 'bg-white text-zinc-900 border border-zinc-200' : 'text-zinc-500 hover:text-zinc-800'}`}
              >
                <Lock className="w-3.5 h-3.5 inline mr-1.5" aria-hidden="true" />
                {isId ? 'Mode Private' : 'Private Mode'}
              </button>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5 lg:gap-6 bg-white border border-zinc-200 rounded-2xl p-6 md:p-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono text-zinc-500 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true"></span>
              <span>{isId ? 'Analisis Lokal' : 'Local Analysis'}</span>
            </div>
            <h2 className="text-fluid-h2 font-black text-zinc-900 tracking-[-0.02em] leading-tight">
              {result.ownerUsername ? `@${result.ownerUsername}` : t('summaryTitle')}
            </h2>
            <p className="text-sm md:text-base text-zinc-600 font-normal mt-2">
              {result.ownerUsername ? `${t('summaryTitle')} • ${t('summaryDesc')}` : t('summaryDesc')}
            </p>
          </div>
          <div className="flex w-full lg:w-auto gap-2.5 flex-col sm:flex-row print:hidden">
            <button
              type="button"
              onClick={onOpenPdfModal}
              className="w-full sm:w-auto px-4 lg:px-5 py-2.5 text-xs lg:text-sm font-semibold text-zinc-700 hover:text-zinc-900 rounded-xl border border-zinc-200 hover:bg-zinc-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              {isId ? 'Simpan PDF' : 'Save PDF'}
            </button>
            <button
              type="button"
              onClick={onResetApp}
              className="w-full sm:w-auto px-5 lg:px-6 py-2.5 text-xs lg:text-sm font-semibold rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors whitespace-nowrap flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {t('checkAnotherBtn')}
            </button>
          </div>
        </motion.div>

        <div className="w-full flex justify-center pb-1">
          <DummyAd variant="in-feed" className="!my-0 max-w-full" />
        </div>

        {/* Sticky Dashboard View Switcher (Eliminates mobile scroll wall to reach accounts) */}
        <div
          role="tablist"
          aria-label={isId ? 'Tampilan dashboard' : 'Dashboard view'}
          className="w-full sticky top-16 md:top-[72px] z-30 bg-zinc-50 py-2 print:hidden"
        >
          <div className="flex items-center gap-1.5 p-1 bg-white border border-zinc-200 rounded-xl overflow-x-auto hide-scrollbar">
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'all'}
              onClick={() => setActiveSection('all')}
              className={`flex-1 min-w-max inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                activeSection === 'all'
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isId ? 'Semua' : 'Overview'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'accounts'}
              onClick={() => setActiveSection('accounts')}
              className={`flex-1 min-w-max inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                activeSection === 'accounts'
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isId ? 'Daftar Akun' : 'Accounts'}</span>
              <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${activeSection === 'accounts' ? 'bg-white/20 dark:bg-zinc-900/15' : 'bg-zinc-100 text-zinc-600'}`}>
                {formatCompactNumber(result.totalUnfollowersCount || result.unfollowers.length)}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'analytics'}
              onClick={() => setActiveSection('analytics')}
              className={`flex-1 min-w-max inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                activeSection === 'analytics'
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isId ? 'Grafik & Tren' : 'Analytics'}</span>
            </button>
          </div>
        </div>

        <NewUnfollowersAlert
          newUnfollowers={newUnfollowers}
          kutuLoncat={kutuLoncat}
          isFirstScan={isFirstScan}
          accountMode={accountMode}
        />

        {isDemo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="w-full bg-white bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 dark-no-gradient p-6 md:p-8 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 print:hidden relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none" aria-hidden="true">
              <Zap className="w-32 h-32 text-blue-600" />
            </div>
            <div className="relative z-10">
              <h3 className="font-bold text-xl md:text-2xl tracking-tight mb-2 flex items-center gap-3 text-blue-900 dark-title">
                <span className="flex h-3 w-3 relative" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
                </span>
                {isId ? 'Mode Demo' : 'Demo Mode'}
              </h3>
              <p className="text-sm md:text-base text-blue-700 dark-desc">
                {isId
                  ? 'Ini adalah contoh data acak. Unggah file ZIP Anda sendiri untuk melihat data asli.'
                  : 'This is sample data. Upload your own ZIP file to see real insights.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onResetApp}
              className="relative z-10 px-5 py-2.5 bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 dark-button-blue font-semibold text-sm rounded-xl transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {isId ? 'Unggah File Saya' : 'Upload My File'}
            </button>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="w-full">
          <MetricCards
            unfollowers={result.totalUnfollowersCount || result.unfollowers.length}
            fans={result.totalFansCount || result.fans.length}
            mutuals={mutualsCount}
            accountMode={accountMode}
          />
        </motion.div>

        {(activeSection === 'all' || activeSection === 'analytics') && (
          <>
            {/* Asymmetric 12-column Band: Breakdown (5) + Mutuals (7) */}
            <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="md:col-span-5 flex">
                <RelationshipPieChart
                  unfollowers={result.totalUnfollowersCount || result.unfollowers.length}
                  fans={result.totalFansCount || result.fans.length}
                  mutuals={mutualsCount}
                />
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="md:col-span-7 flex">
                <MutualStats data={result.mutualStats} />
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="w-full">
              <GrowthChart data={result.timeline} />
            </motion.div>

            <div className="w-full flex justify-center py-2">
              <DummyAd variant="in-feed" className="!my-0 max-w-full" />
            </div>

            {/* Asymmetric 12-column Band: Account Health (5) + Oldest Loyal Followers (7) */}
            <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="md:col-span-5 flex">
                <AccountHealthRatio
                  followers={result.followersCount}
                  following={result.followingCount}
                />
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="md:col-span-7 flex">
                <LoyalFollowers data={result.oldestFollowers} accountMode={accountMode} />
              </motion.div>
            </div>

            {/* Asymmetric 12-column Band: Cohort (7) + Seasonality Radar (5) */}
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="lg:col-span-7 flex">
                <CohortChart data={result.cohortData} />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="lg:col-span-5 flex">
                <SeasonalityRadar data={result.timeline} />
              </motion.div>
            </div>
          </>
        )}

        {(activeSection === 'all' || activeSection === 'accounts') && (
          <>
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="w-full">
              <PendingRequests data={result.pendingRequests} />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="w-full">
              <UserTable
                unfollowers={result.unfollowers}
                fans={result.fans}
                mutuals={result.mutuals}
                ownerUsername={result.ownerUsername || 'my_account'}
                isPremium={isPremium}
                onUnlock={onUnlock}
                totalUnfollowersCount={result.totalUnfollowersCount || result.unfollowers.length}
                totalFansCount={result.totalFansCount || result.fans.length}
                totalMutualsCount={result.totalMutualsCount || result.mutuals.length}
                accountMode={accountMode}
              />
            </motion.div>
          </>
        )}

        {/* Purposeful End-of-Dashboard Bar */}
        <div className="w-full pt-4 flex items-center justify-between border-t border-zinc-200 text-xs text-zinc-500 print:hidden">
          <span className="font-mono">
            {isId ? '100% diproses lokal di browser' : '100% processed locally in-browser'}
          </span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-zinc-200 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            {isId ? 'Kembali ke Atas' : 'Back to Top'}
          </button>
        </div>
      </div>

      {/* Sidebar Dummy Ad */}
      <div className="hidden xl:block w-[300px] sticky top-24 shrink-0 print:hidden">
        <DummyAd variant="sidebar" className="w-full h-full" />
      </div>
    </div>
  );
}
