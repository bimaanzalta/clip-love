'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastCtx {
  toast: (message: string, type?: ToastType) => void;
}

const Ctx = createContext<ToastCtx>({ toast: () => {} });

export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(
      () => setToasts((prev) => prev.slice(1)),
      4000,
    );
    return () => clearTimeout(timer);
  }, [toasts]);

  const dotColor: Record<ToastType, string> = {
    success: 'bg-neon-cyan',
    error: 'bg-neon-pink animate-pulse',
    info: 'bg-white/60',
  };
  const borderColor: Record<ToastType, string> = {
    success: 'border-neon-cyan/40 shadow-neon-cyan',
    error: 'border-neon-pink/40 shadow-neon-pink',
    info: 'border-white/15',
  };

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-fade-in flex max-w-xs items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg backdrop-blur-xl bg-bg-raised/90 text-white ${borderColor[t.type]}`}
          >
            <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${dotColor[t.type]}`} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
