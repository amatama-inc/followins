"use client";

import { useCallback } from 'react';
import { ParseResult, ZipParseError } from '@/utils/instagramParser';
import { parseInstagramZipInWorker } from '@/utils/parseZipWorker';
import { saveHistory, saveLastScanData, getLastScanData } from '@/utils/storage';
import {
  saveAccountScanToDB,
  saveScanSnapshotToDB,
  getLatestScanSnapshotFromDB,
} from '@/utils/indexedDB';
import { createDemoDataset } from '@/data/demoDataset';
import { useToast } from '@/contexts/ToastContext';
import { useLanguage } from '@/i18n/LanguageContext';

interface UseZipAnalysisParams {
  setStatus: (status: 'idle' | 'loading' | 'done') => void;
  setParseCompleted: (done: boolean) => void;
  setIsFastLoading: (fast: boolean) => void;
  setIsDemo: (demo: boolean) => void;
  setIsHtmlFormatModalOpen: (open: boolean) => void;
  setHasHistoryForDivider: (has: boolean) => void;
  applySessionData: (
    fullData: ParseResult,
    allNewUnf: string[],
    allKutu: string[],
    firstScan: boolean
  ) => void;
  bumpRefresh: () => void;
}

/**
 * Pure O(N) Set-based diffing helper for historical unfollower & Kutu Loncat detection.
 */
export function computeHistoricalDiff(
  currentUnfollowers: string[],
  previousScan: { unfollowers: string[]; fans: string[]; mutuals: string[] } | null
): { newUnfollowers: string[]; kutuLoncat: string[]; isFirstScan: boolean } {
  if (!previousScan) {
    return { newUnfollowers: [], kutuLoncat: [], isFirstScan: true };
  }

  const prevUnfSet = new Set(previousScan.unfollowers);
  const prevLoyalSet = new Set([...previousScan.fans, ...previousScan.mutuals]);

  const newUnfollowers = currentUnfollowers.filter((u) => !prevUnfSet.has(u));
  const kutuLoncat = newUnfollowers.filter((u) => prevLoyalSet.has(u));

  return { newUnfollowers, kutuLoncat, isFirstScan: false };
}

export function useZipAnalysis({
  setStatus,
  setParseCompleted,
  setIsFastLoading,
  setIsDemo,
  setIsHtmlFormatModalOpen,
  setHasHistoryForDivider,
  applySessionData,
  bumpRefresh,
}: UseZipAnalysisParams) {
  const { showToast } = useToast();
  const { language } = useLanguage();

  const handleDemo = useCallback(() => {
    setIsDemo(true);
    setIsFastLoading(false);
    setStatus('loading');
    setParseCompleted(false);

    setTimeout(() => {
      const { result: demoData, newUnfollowers: allNewUnf, kutuLoncat: allKutu } = createDemoDataset();
      applySessionData(demoData, allNewUnf, allKutu, false);

      try {
        localStorage.setItem('followins_latest_session', JSON.stringify({
          result: demoData,
          newUnfollowers: allNewUnf,
          kutuLoncat: allKutu,
          isFirstScan: false,
        }));
      } catch {
        // Ignore quota error
      }

      if (demoData.ownerUsername) {
        void saveAccountScanToDB(demoData.ownerUsername, demoData, allNewUnf, allKutu, false).then(() => {
          bumpRefresh();
        });
      }

      setParseCompleted(true);
    }, 8000);
  }, [setIsDemo, setIsFastLoading, setStatus, setParseCompleted, applySessionData, bumpRefresh]);

  const handleFile = useCallback(async (file: File) => {
    setIsDemo(false);
    setIsFastLoading(false);
    setStatus('loading');
    setParseCompleted(false);

    const startTime = Date.now();
    let data: ParseResult;
    try {
      data = await parseInstagramZipInWorker(file);
    } catch (err) {
      setStatus('idle');
      if (err instanceof ZipParseError) {
        if (err.code === 'INVALID_FORMAT_HTML') {
          setIsHtmlFormatModalOpen(true);
          return;
        }
        if (err.code === 'ZIP_BOMB_DETECTED') {
          showToast(
            language === 'en'
              ? 'Archive blocked for safety: uncompressed size exceeds 500 MB.'
              : 'Arsip diblokir demi keamanan: ukuran terkompresi melebihi batas aman 500 MB.',
            'error'
          );
          return;
        }
      }
      showToast(
        language === 'en'
          ? 'Failed to read the ZIP file. Please make sure it is a valid Instagram JSON export.'
          : 'Gagal membaca file ZIP. Pastikan file merupakan ekspor JSON Instagram yang valid.',
        'error'
      );
      return;
    }

    const elapsed = Date.now() - startTime;
    if (elapsed < 8000) {
      await new Promise((r) => setTimeout(r, 8000 - elapsed));
    }

    // Historical Tracker & Kutu Loncat Detector (O(N) Set diffing via FollowinsDB v2)
    const trackerUsername = data.ownerUsername || 'my_account';
    const previousSnapshot =
      (await getLatestScanSnapshotFromDB(trackerUsername)) ||
      getLastScanData(trackerUsername);

    const {
      newUnfollowers: finalNewUnf,
      kutuLoncat: finalKutuLoncat,
      isFirstScan: finalIsFirstScan,
    } = computeHistoricalDiff(data.unfollowers, previousSnapshot);

    applySessionData(data, finalNewUnf, finalKutuLoncat, finalIsFirstScan);

    // Persist snapshot into FollowinsDB v2 + safe localStorage fallback
    await saveScanSnapshotToDB(trackerUsername, data.unfollowers, data.fans, data.mutuals);
    saveLastScanData(trackerUsername, data.unfollowers, data.fans, data.mutuals);

    const newHistory = saveHistory({
      unfollowers: data.unfollowers.length,
      fans: data.fans.length,
      mutuals: data.mutuals.length,
    });
    if (newHistory.length > 0) {
      setHasHistoryForDivider(true);
    }

    try {
      localStorage.setItem('followins_latest_session', JSON.stringify({
        result: data,
        newUnfollowers: finalNewUnf,
        kutuLoncat: finalKutuLoncat,
        isFirstScan: finalIsFirstScan,
      }));
    } catch {
      console.warn('LocalStorage quota reached; full session safely persisted in FollowinsDB v2.');
    }

    if (data.ownerUsername) {
      await saveAccountScanToDB(data.ownerUsername, data, finalNewUnf, finalKutuLoncat, finalIsFirstScan);
      bumpRefresh();
    }

    setParseCompleted(true);
  }, [
    setIsDemo,
    setIsFastLoading,
    setStatus,
    setParseCompleted,
    setIsHtmlFormatModalOpen,
    setHasHistoryForDivider,
    applySessionData,
    bumpRefresh,
    showToast,
    language,
  ]);

  return { handleFile, handleDemo };
}
