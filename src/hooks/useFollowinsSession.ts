"use client";

import { useState, useEffect, useCallback } from 'react';
import { track } from '@vercel/analytics';
import { ParseResult } from '@/utils/instagramParser';
import {
  getUnlockedAccounts,
  addUnlockedAccount,
  getLastActiveUsername,
  setLastActiveUsername,
} from '@/utils/storage';
import {
  getAccountScanFromDB,
  migrateLocalStorageToFollowinsDBv2,
} from '@/utils/indexedDB';

export interface SecureCacheData {
  unfollowers: string[];
  fans: string[];
  mutuals: string[];
  newUnfollowers: string[];
  kutuLoncat: string[];
}

// Module-scoped memory cache (anti F12 inspection of full lists on free tier)
let secureCache: SecureCacheData | null = null;

export function useFollowinsSession() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [parseCompleted, setParseCompleted] = useState(false);
  const [isFastLoading, setIsFastLoading] = useState(false);
  const [isHtmlFormatModalOpen, setIsHtmlFormatModalOpen] = useState(false);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [hasHistoryForDivider, setHasHistoryForDivider] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [newUnfollowers, setNewUnfollowers] = useState<string[]>([]);
  const [kutuLoncat, setKutuLoncat] = useState<string[]>([]);
  const [isFirstScan, setIsFirstScan] = useState(false);
  const [accountMode, setAccountMode] = useState<'public' | 'private'>('public');
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [triggerRefresh, setTriggerRefresh] = useState(0);

  // Run one-time FollowinsDB v2 migration & check local history on mount
  useEffect(() => {
    void migrateLocalStorageToFollowinsDBv2();
    try {
      const stored = localStorage.getItem('followins_history');
      if (stored && JSON.parse(stored).length > 0) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setHasHistoryForDivider(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Sync URL & Vercel Analytics on status transition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (status === 'done') {
        window.history.pushState(null, '', '/dashboard');
      } else if (status === 'idle') {
        window.history.pushState(null, '', '/');
      }
    }

    if (status === 'done') {
      try {
        track('Dashboard_Viewed');
      } catch {
        // Ignore analytics error
      }
    } else if (status === 'idle') {
      try {
        track('Landing_Viewed');
      } catch {
        // Ignore analytics error
      }
    }
  }, [status]);

  const applySessionData = useCallback((
    fullData: ParseResult,
    allNewUnf: string[],
    allKutu: string[],
    firstScan: boolean
  ) => {
    secureCache = {
      unfollowers: fullData.unfollowers,
      fans: fullData.fans,
      mutuals: fullData.mutuals,
      newUnfollowers: allNewUnf,
      kutuLoncat: allKutu,
    };

    const owner = fullData.ownerUsername || 'my_account';
    const currentIsPremium = getUnlockedAccounts().includes(owner);

    const dataForState: ParseResult = { ...fullData };
    if (!currentIsPremium) {
      dataForState.unfollowers = fullData.unfollowers.slice(0, 250);
      dataForState.fans = fullData.fans.slice(0, 250);
      dataForState.mutuals = fullData.mutuals.slice(0, 250);
    }

    setResult(dataForState);
    setNewUnfollowers(!currentIsPremium ? allNewUnf.slice(0, 250) : allNewUnf);
    setKutuLoncat(!currentIsPremium ? allKutu.slice(0, 250) : allKutu);
    setIsFirstScan(firstScan);
    if (fullData.ownerUsername) {
      setLastActiveUsername(fullData.ownerUsername);
    }
  }, []);

  const handleSwitchAccount = useCallback(async (username: string) => {
    try {
      const stored = await getAccountScanFromDB(username);
      if (stored) {
        setIsDemo(false);
        setIsFastLoading(true);
        setStatus('loading');
        setParseCompleted(false);

        applySessionData(
          stored.data,
          stored.newUnfollowers || [],
          stored.kutuLoncat || [],
          stored.isFirstScan || false
        );

        try {
          localStorage.setItem('followins_latest_session', JSON.stringify({
            result: stored.data,
            newUnfollowers: stored.newUnfollowers || [],
            kutuLoncat: stored.kutuLoncat || [],
            isFirstScan: stored.isFirstScan || false,
          }));
        } catch {
          // Ignore quota error for large accounts; IndexedDB holds full data
        }

        setTimeout(() => {
          setParseCompleted(true);
        }, 1200);
      }
    } catch (error) {
      console.error('Failed to switch account:', error);
    }
  }, [applySessionData]);

  const handleRestore = useCallback(async () => {
    try {
      // Prefer FollowinsDB v2 via lightweight pointer first (safe for 100k+ accounts)
      const lastActive = getLastActiveUsername();
      if (lastActive) {
        const stored = await getAccountScanFromDB(lastActive);
        if (stored) {
          await handleSwitchAccount(lastActive);
          return;
        }
      }

      // Fallback to legacy localStorage session
      const raw = localStorage.getItem('followins_latest_session');
      if (raw) {
        const session = JSON.parse(raw);
        if (session && session.result) {
          setIsDemo(false);
          setIsFastLoading(true);
          setStatus('loading');
          setParseCompleted(false);

          applySessionData(
            session.result,
            session.newUnfollowers || [],
            session.kutuLoncat || [],
            session.isFirstScan || false
          );

          setTimeout(() => {
            setParseCompleted(true);
          }, 1200);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, [applySessionData, handleSwitchAccount]);

  const isPremium = result
    ? getUnlockedAccounts().includes(result.ownerUsername || 'my_account')
    : false;

  const handleUnlock = useCallback(() => {
    if (result && result.ownerUsername) {
      addUnlockedAccount(result.ownerUsername);
    }

    if (secureCache && result) {
      setResult({
        ...result,
        unfollowers: secureCache.unfollowers,
        fans: secureCache.fans,
        mutuals: secureCache.mutuals,
      });
      setNewUnfollowers(secureCache.newUnfollowers);
      setKutuLoncat(secureCache.kutuLoncat);
    }
  }, [result]);

  const resetApp = useCallback(() => {
    setStatus('idle');
    setIsDemo(false);
  }, []);

  const bumpRefresh = useCallback(() => {
    setTriggerRefresh((prev) => prev + 1);
  }, []);

  return {
    status,
    setStatus,
    parseCompleted,
    setParseCompleted,
    isFastLoading,
    setIsFastLoading,
    isHtmlFormatModalOpen,
    setIsHtmlFormatModalOpen,
    result,
    hasHistoryForDivider,
    setHasHistoryForDivider,
    isDemo,
    setIsDemo,
    newUnfollowers,
    kutuLoncat,
    isFirstScan,
    accountMode,
    setAccountMode,
    isPdfModalOpen,
    setIsPdfModalOpen,
    triggerRefresh,
    bumpRefresh,
    isPremium,
    applySessionData,
    handleSwitchAccount,
    handleRestore,
    handleUnlock,
    resetApp,
  };
}
