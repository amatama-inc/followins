import { ParseResult } from './instagramParser';

const DB_NAME = 'FollowinsDB';
const STORE_ACCOUNTS = 'AccountScans';
const STORE_SNAPSHOTS = 'ScanSnapshots';
const STORE_LABELS = 'UserLabels';
export const DB_VERSION = 2;

export interface StoredAccount {
  username: string;
  lastScanDate: number;
  data: ParseResult;
  newUnfollowers: string[];
  kutuLoncat: string[];
  isFirstScan: boolean;
}

export interface ScanSnapshotRecord {
  id: string; // "<username>:<timestamp>"
  username: string;
  timestamp: number;
  unfollowers: string[];
  fans: string[];
  mutuals: string[];
}

export interface UserLabelsRecord {
  ownerUsername: string;
  labels: Record<string, string>;
  updatedAt: number;
}

export interface FollowinsBackupPayload {
  schemaVersion: '1.0';
  exportedAt: string;
  app: 'followins';
  accounts: StoredAccount[];
  labels: Record<string, Record<string, string>>;
}

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Error opening IndexedDB'));
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_ACCOUNTS)) {
        db.createObjectStore(STORE_ACCOUNTS, { keyPath: 'username' });
      }
      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        const snapStore = db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
        snapStore.createIndex('by_username', 'username', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_LABELS)) {
        db.createObjectStore(STORE_LABELS, { keyPath: 'ownerUsername' });
      }
    };
  });
};

export const saveAccountScanToDB = async (
  username: string,
  data: ParseResult,
  newUnfollowers: string[],
  kutuLoncat: string[],
  isFirstScan: boolean
): Promise<void> => {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction([STORE_ACCOUNTS], 'readwrite');
      const store = transaction.objectStore(STORE_ACCOUNTS);

      const storedAccount: StoredAccount = {
        username,
        lastScanDate: Date.now(),
        data,
        newUnfollowers,
        kutuLoncat,
        isFirstScan,
      };

      const request = store.put(storedAccount);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to save account scan'));
    });
  } catch (error) {
    console.error('saveAccountScanToDB error:', error);
  }
};

export const getAccountScanFromDB = async (username: string): Promise<StoredAccount | null> => {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_ACCOUNTS], 'readonly');
      const store = transaction.objectStore(STORE_ACCOUNTS);
      const request = store.get(username);

      request.onsuccess = (event) => {
        const result = (event.target as IDBRequest).result as StoredAccount | undefined;
        resolve(result || null);
      };

      request.onerror = () => reject(new Error('Failed to get account scan'));
    });
  } catch (error) {
    console.error('getAccountScanFromDB error:', error);
    return null;
  }
};

export const getAllStoredAccounts = async (): Promise<Pick<StoredAccount, 'username' | 'lastScanDate'>[]> => {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_ACCOUNTS], 'readonly');
      const store = transaction.objectStore(STORE_ACCOUNTS);
      const request = store.getAll();

      request.onsuccess = (event) => {
        const results = (event.target as IDBRequest).result as StoredAccount[];
        const accounts = results.map((r) => ({
          username: r.username,
          lastScanDate: r.lastScanDate,
        }));
        accounts.sort((a, b) => b.lastScanDate - a.lastScanDate);
        resolve(accounts);
      };

      request.onerror = () => reject(new Error('Failed to get all accounts'));
    });
  } catch (error) {
    console.error('getAllStoredAccounts error:', error);
    return [];
  }
};

export const saveScanSnapshotToDB = async (
  username: string,
  unfollowers: string[],
  fans: string[],
  mutuals: string[],
  timestamp = Date.now()
): Promise<void> => {
  if (!username) return;
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SNAPSHOTS], 'readwrite');
      const store = tx.objectStore(STORE_SNAPSHOTS);
      const record: ScanSnapshotRecord = {
        id: `${username}:${timestamp}`,
        username,
        timestamp,
        unfollowers,
        fans,
        mutuals,
      };
      store.put(record);

      // Retain at most 12 latest snapshots per account
      const index = store.index('by_username');
      const getReq = index.getAll(username);
      getReq.onsuccess = () => {
        const all = (getReq.result as ScanSnapshotRecord[]).sort((a, b) => b.timestamp - a.timestamp);
        if (all.length > 12) {
          all.slice(12).forEach((oldSnap) => {
            store.delete(oldSnap.id);
          });
        }
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(new Error('Failed to save scan snapshot'));
    });
  } catch (error) {
    console.error('saveScanSnapshotToDB error:', error);
  }
};

export const getLatestScanSnapshotFromDB = async (username: string): Promise<ScanSnapshotRecord | null> => {
  if (!username) return null;
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_SNAPSHOTS], 'readonly');
      const store = tx.objectStore(STORE_SNAPSHOTS);
      const index = store.index('by_username');
      const req = index.getAll(username);

      req.onsuccess = () => {
        const all = (req.result as ScanSnapshotRecord[]) || [];
        if (all.length === 0) {
          resolve(null);
          return;
        }
        all.sort((a, b) => b.timestamp - a.timestamp);
        resolve(all[0]);
      };
      req.onerror = () => reject(new Error('Failed to read scan snapshots'));
    });
  } catch (error) {
    console.error('getLatestScanSnapshotFromDB error:', error);
    return null;
  }
};

export const saveUserLabelsToDB = async (
  ownerUsername: string,
  labels: Record<string, string>
): Promise<void> => {
  if (!ownerUsername) return;
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_LABELS], 'readwrite');
      const store = tx.objectStore(STORE_LABELS);
      const record: UserLabelsRecord = {
        ownerUsername,
        labels,
        updatedAt: Date.now(),
      };
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(new Error('Failed to save user labels'));
    });
  } catch (error) {
    console.error('saveUserLabelsToDB error:', error);
  }
};

export const getUserLabelsFromDB = async (ownerUsername: string): Promise<Record<string, string>> => {
  if (!ownerUsername) return {};
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_LABELS], 'readonly');
      const store = tx.objectStore(STORE_LABELS);
      const req = store.get(ownerUsername);
      req.onsuccess = () => {
        const record = req.result as UserLabelsRecord | undefined;
        resolve(record?.labels || {});
      };
      req.onerror = () => reject(new Error('Failed to read user labels'));
    });
  } catch (error) {
    console.error('getUserLabelsFromDB error:', error);
    return {};
  }
};

export const deleteAccountScanFromDB = async (username: string): Promise<void> => {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_ACCOUNTS, STORE_SNAPSHOTS, STORE_LABELS], 'readwrite');
      tx.objectStore(STORE_ACCOUNTS).delete(username);
      tx.objectStore(STORE_LABELS).delete(username);

      const snapStore = tx.objectStore(STORE_SNAPSHOTS);
      const index = snapStore.index('by_username');
      const req = index.getAllKeys(username);
      req.onsuccess = () => {
        const keys = req.result || [];
        keys.forEach((key) => snapStore.delete(key));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(new Error('Failed to delete account data from IndexedDB'));
    });
  } catch (error) {
    console.error('deleteAccountScanFromDB error:', error);
  }
};

/**
 * Seamless one-time migration of legacy LocalStorage scan/label keys into FollowinsDB v2.
 * Preserves existing user data without breaking backward compatibility.
 */
export const migrateLocalStorageToFollowinsDBv2 = async (): Promise<void> => {
  if (typeof window === 'undefined') return;
  try {
    if (localStorage.getItem('followins_idb_v2_migrated') === '1') return;

    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) keys.push(k);
    }

    for (const key of keys) {
      if (key.startsWith('followins_scan_')) {
        const username = key.replace('followins_scan_', '');
        const raw = localStorage.getItem(key);
        if (username && raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.unfollowers) && Array.isArray(parsed.fans) && Array.isArray(parsed.mutuals)) {
              const existing = await getLatestScanSnapshotFromDB(username);
              if (!existing) {
                await saveScanSnapshotToDB(
                  username,
                  parsed.unfollowers,
                  parsed.fans,
                  parsed.mutuals,
                  typeof parsed.timestamp === 'number' ? parsed.timestamp : Date.now()
                );
              }
            }
          } catch {
            // Skip malformed legacy scan entry
          }
        }
      } else if (key.startsWith('followins_labels_')) {
        const username = key.replace('followins_labels_', '');
        const raw = localStorage.getItem(key);
        if (username && raw) {
          try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              const existing = await getUserLabelsFromDB(username);
              if (Object.keys(existing).length === 0) {
                await saveUserLabelsToDB(username, parsed);
              }
            }
          } catch {
            // Skip malformed legacy labels entry
          }
        }
      }
    }

    localStorage.setItem('followins_idb_v2_migrated', '1');
  } catch (error) {
    console.error('migrateLocalStorageToFollowinsDBv2 error:', error);
  }
};

/**
 * Exports all local accounts and CRM labels into a portable .followins.json payload (0 server storage).
 */
export const exportFollowinsBackup = async (): Promise<FollowinsBackupPayload> => {
  const db = await openDB();
  const accounts = await new Promise<StoredAccount[]>((resolve, reject) => {
    const tx = db.transaction([STORE_ACCOUNTS], 'readonly');
    const req = tx.objectStore(STORE_ACCOUNTS).getAll();
    req.onsuccess = () => resolve((req.result as StoredAccount[]) || []);
    req.onerror = () => reject(new Error('Failed to export accounts'));
  });

  const labelRecords = await new Promise<UserLabelsRecord[]>((resolve, reject) => {
    const tx = db.transaction([STORE_LABELS], 'readonly');
    const req = tx.objectStore(STORE_LABELS).getAll();
    req.onsuccess = () => resolve((req.result as UserLabelsRecord[]) || []);
    req.onerror = () => reject(new Error('Failed to export labels'));
  });

  const labels: Record<string, Record<string, string>> = {};
  labelRecords.forEach((rec) => {
    labels[rec.ownerUsername] = rec.labels;
  });

  // Also include any localStorage labels not yet synced
  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('followins_labels_')) {
          const username = key.replace('followins_labels_', '');
          if (!labels[username]) {
            const parsed = JSON.parse(localStorage.getItem(key) || '{}');
            if (parsed && typeof parsed === 'object') {
              labels[username] = parsed;
            }
          }
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }

  return {
    schemaVersion: '1.0',
    exportedAt: new Date().toISOString(),
    app: 'followins',
    accounts,
    labels,
  };
};

/**
 * Imports a .followins.json backup payload locally into FollowinsDB v2.
 */
export const importFollowinsBackup = async (
  payload: unknown
): Promise<{ accountsImported: number; labelsImported: number }> => {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid backup file format.');
  }
  const obj = payload as Partial<FollowinsBackupPayload>;
  if (obj.app !== 'followins' || obj.schemaVersion !== '1.0' || !Array.isArray(obj.accounts)) {
    throw new Error('Unrecognized Followins backup schema.');
  }

  let accountsImported = 0;
  let labelsImported = 0;

  for (const acc of obj.accounts) {
    if (acc && typeof acc.username === 'string' && acc.data) {
      await saveAccountScanToDB(
        acc.username,
        acc.data,
        Array.isArray(acc.newUnfollowers) ? acc.newUnfollowers : [],
        Array.isArray(acc.kutuLoncat) ? acc.kutuLoncat : [],
        Boolean(acc.isFirstScan)
      );
      accountsImported++;
    }
  }

  if (obj.labels && typeof obj.labels === 'object') {
    for (const [ownerUsername, labelMap] of Object.entries(obj.labels)) {
      if (ownerUsername && labelMap && typeof labelMap === 'object') {
        await saveUserLabelsToDB(ownerUsername, labelMap);
        try {
          localStorage.setItem(`followins_labels_${ownerUsername}`, JSON.stringify(labelMap));
        } catch {
          // Ignore localStorage quota
        }
        labelsImported++;
      }
    }
  }

  return { accountsImported, labelsImported };
};
