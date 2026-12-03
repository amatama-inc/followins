"use client";

import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export type ToastType = 'error' | 'warning' | 'success' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, durationMs?: number) => void;
}

const ToastContext = createContext<ToastContextType>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info', durationMs = 5000) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    if (durationMs > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
    }
  }, []);

  const getStyle = (type: ToastType) => {
    switch (type) {
      case 'error':
        return {
          container: 'bg-rose-950/95 border-rose-500/40 text-rose-100',
          icon: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />,
        };
      case 'warning':
        return {
          container: 'bg-amber-950/95 border-amber-500/40 text-amber-100',
          icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />,
        };
      case 'success':
        return {
          container: 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />,
        };
      default:
        return {
          container: 'bg-zinc-900/95 border-zinc-700 text-zinc-100',
          icon: <Info className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />,
        };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-4 right-4 z-[10000] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none print:hidden"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const style = getStyle(toast.type);
            return (
              <motion.div
                key={toast.id}
                role="alert"
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-2xl backdrop-blur-md ${style.container}`}
              >
                {style.icon}
                <p className="text-sm leading-snug flex-1 font-medium">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Close notification"
                  className="p-1 rounded-lg hover:bg-white/10 transition-colors shrink-0"
                >
                  <X className="w-4 h-4 opacity-70 hover:opacity-100" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
