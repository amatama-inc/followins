import { saveUserLabelsToDB } from './indexedDB';

export interface HistoryRecord {
  date: string;
  unfollowers: number;
  fans: number;
  mutuals: number;
  timestamp: number;
}

const safeGetItem = (key: string): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSetItem = (key: string, value: string): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

export const saveHistory = (record: Omit<HistoryRecord, 'date' | 'timestamp'>): HistoryRecord[] => {
  if (typeof window === 'undefined') return [];

  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });

  const newRecord: HistoryRecord = {
    ...record,
    date: dateStr,
    timestamp: now.getTime(),
  };

  const existingStr = safeGetItem('followins_history');
  let history: HistoryRecord[] = [];

  if (existingStr) {
    try {
      history = JSON.parse(existingStr);
    } catch {
      history = [];
    }
  }

  const existingIndex = history.findIndex((h) => h.date === dateStr);
  if (existingIndex >= 0) {
    history[existingIndex] = newRecord;
  } else {
    history.push(newRecord);
  }

  if (history.length > 6) {
    history = history.slice(history.length - 6);
  }

  safeSetItem('followins_history', JSON.stringify(history));
  return history;
};

export interface LastScanData {
  timestamp: number;
  unfollowers: string[];
  fans: string[];
  mutuals: string[];
}

export const saveLastScanData = (
  username: string,
  unfollowers: string[],
  fans: string[],
  mutuals: string[]
) => {
  if (typeof window === 'undefined' || !username) return;
  const data: LastScanData = {
    timestamp: Date.now(),
    unfollowers,
    fans,
    mutuals,
  };
  safeSetItem(`followins_scan_${username}`, JSON.stringify(data));
};

export const getLastScanData = (username: string): LastScanData | null => {
  if (typeof window === 'undefined' || !username) return null;
  const existingStr = safeGetItem(`followins_scan_${username}`);
  if (existingStr) {
    try {
      return JSON.parse(existingStr);
    } catch {
      return null;
    }
  }
  return null;
};

export const getUserLabels = (ownerUsername: string): Record<string, string> => {
  if (typeof window === 'undefined' || !ownerUsername) return {};
  const existingStr = safeGetItem(`followins_labels_${ownerUsername}`);
  if (existingStr) {
    try {
      return JSON.parse(existingStr);
    } catch {
      return {};
    }
  }
  return {};
};

export const saveUserLabel = (ownerUsername: string, targetUser: string, label: string) => {
  if (typeof window === 'undefined' || !ownerUsername || !targetUser) return;
  const labels = getUserLabels(ownerUsername);

  if (label.trim() === '') {
    delete labels[targetUser];
  } else {
    labels[targetUser] = label.trim();
  }

  safeSetItem(`followins_labels_${ownerUsername}`, JSON.stringify(labels));
  // Sync into FollowinsDB v2 (IndexedDB) for large-scale durability
  void saveUserLabelsToDB(ownerUsername, labels);
};

export const getUnlockedAccounts = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = safeGetItem('followins_unlocked_accounts');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const addUnlockedAccount = (username: string) => {
  if (typeof window === 'undefined') return;
  const accounts = getUnlockedAccounts();
  if (!accounts.includes(username)) {
    accounts.push(username);
    safeSetItem('followins_unlocked_accounts', JSON.stringify(accounts));
  }
};

export const hasPremiumPlusLicense = (): boolean => {
  if (typeof window === 'undefined') return false;
  const data = safeGetItem('followins_premium_plus');
  return !!data;
};

export const activatePremiumPlus = () => {
  if (typeof window === 'undefined') return;
  safeSetItem('followins_premium_plus', 'true');
  window.dispatchEvent(new Event('premium_plus_activated'));
};

export const setLastActiveUsername = (username: string) => {
  if (!username) return;
  safeSetItem('followins_last_active_username', username);
};

export const getLastActiveUsername = (): string | null => {
  return safeGetItem('followins_last_active_username');
};
