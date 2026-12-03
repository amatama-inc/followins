"use client";

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Users, ChevronDown, Trash2, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { getAllStoredAccounts, deleteAccountScanFromDB } from '@/utils/indexedDB';
import { useLanguage } from '@/i18n/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { motion, AnimatePresence } from 'framer-motion';

interface AccountSwitcherProps {
  currentUsername: string | null;
  onSwitchAccount: (username: string) => void;
  triggerRefresh: number;
  onHasAccounts?: (hasAccounts: boolean) => void;
}

export default function AccountSwitcher({ currentUsername, onSwitchAccount, triggerRefresh, onHasAccounts }: AccountSwitcherProps) {
  const { language } = useLanguage();
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [accounts, setAccounts] = useState<{ username: string, lastScanDate: number }[]>([]);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const deleteModalRef = useRef<HTMLDivElement>(null);

  useFocusTrap(deleteModalRef, Boolean(pendingDelete), () => setPendingDelete(null));

  const isId = language === 'id';

  useEffect(() => {
    const fetchAccounts = async () => {
      const stored = await getAllStoredAccounts();
      setAccounts(stored);
      if (onHasAccounts) {
        onHasAccounts(stored.length > 0);
      }
    };
    fetchAccounts();
  }, [triggerRefresh, isOpen, onHasAccounts]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const requestDelete = (e: React.MouseEvent, username: string) => {
    e.stopPropagation();
    setPendingDelete(username);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const username = pendingDelete;
    setPendingDelete(null);

    await deleteAccountScanFromDB(username);
    try {
      localStorage.removeItem(`followins_scan_${username}`);
      localStorage.removeItem(`followins_labels_${username}`);
      const latestStr = localStorage.getItem('followins_latest_session');
      if (latestStr) {
        const parsed = JSON.parse(latestStr);
        if (parsed?.result?.ownerUsername === username || parsed?.data?.ownerUsername === username) {
          localStorage.removeItem('followins_latest_session');
        }
      }
      if (localStorage.getItem('followins_last_active_username') === username) {
        localStorage.removeItem('followins_last_active_username');
      }
    } catch (err) {
      console.error('Failed to clean localStorage for deleted account:', err);
    }

    setAccounts(prev => prev.filter(a => a.username !== username));
    showToast(
      isId
        ? `Data @${username} telah dihapus dari perangkat ini.`
        : `Data for @${username} has been removed from this device.`,
      'info'
    );

    if (currentUsername === username) {
      window.location.reload();
    }
  };

  if (accounts.length === 0) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        title={isId ? 'Ganti Akun' : 'Switch Account'}
        aria-label={isId ? 'Ganti Akun' : 'Switch Account'}
        data-testid="account-switcher-trigger"
      >
        <Users className="text-zinc-600 dark:text-zinc-400 w-3.5 h-3.5 sm:w-4 sm:h-4" />
        <span className="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 max-w-[50px] sm:max-w-[100px] truncate">
          {currentUsername ? `@${currentUsername}` : (isId ? 'Akun' : 'Accounts')}
        </span>
        <ChevronDown className="text-zinc-400 w-3 h-3 sm:w-3.5 sm:h-3.5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg z-50 overflow-hidden"
          >
            <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                {isId ? `Akun Tersimpan (${accounts.length})` : `Saved Accounts (${accounts.length})`}
              </span>
            </div>
            <div className="max-h-[300px] overflow-y-auto" role="menu">
              {accounts.map(acc => (
                <div
                  key={acc.username}
                  className="w-full flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/50 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSwitchAccount(acc.username);
                      setIsOpen(false);
                    }}
                    className="flex-1 flex items-center gap-2 p-3 text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
                  >
                    <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 font-bold text-xs">
                      {acc.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex flex-col truncate">
                      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">@{acc.username}</span>
                      <span className="text-[10px] text-zinc-500">
                        {new Date(acc.lastScanDate).toLocaleDateString(isId ? 'id-ID' : 'en-US')}
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 pr-2">
                    {currentUsername === acc.username && (
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0" aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      onClick={(e) => requestDelete(e, acc.username)}
                      className="min-w-[28px] min-h-[28px] flex items-center justify-center p-1.5 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                      title={isId ? 'Hapus Akun' : 'Remove Account'}
                      aria-label={isId ? `Hapus data @${acc.username}` : `Remove @${acc.username} data`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Bilingual Delete Confirm Modal */}
      {pendingDelete && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-modal-title"
          data-testid="delete-account-modal"
        >
          <div className="absolute inset-0" onClick={() => setPendingDelete(null)} />
          <div
            ref={deleteModalRef}
            tabIndex={-1}
            className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-6 focus:outline-none"
          >
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              aria-label={isId ? 'Tutup dialog konfirmasi' : 'Close confirmation dialog'}
              className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 id="delete-account-modal-title" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {isId ? 'Hapus Data Akun?' : 'Delete Account Data?'}
              </h3>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              {isId
                ? `Hapus seluruh data riwayat scan dan label CRM milik @${pendingDelete} dari perangkat ini? Tindakan ini tidak dapat dibatalkan.`
                : `Remove all saved scan history and CRM labels for @${pendingDelete} from this device? This action cannot be undone.`}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors"
              >
                {isId ? 'Ya, Hapus Data' : 'Yes, Delete Data'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
