"use client";

import { AnimatePresence, motion } from "framer-motion";
import { create } from "zustand";

interface Toast {
  id: number;
  title: string;
  description?: string;
  emoji?: string;
  color?: string;
}

interface ToastStore {
  toasts: Toast[];
  push: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
}

let n = 0;
export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  push: (t) => {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[100] flex flex-col items-center gap-2 px-4"
      style={{ top: "calc(env(safe-area-inset-top, 0px) + 16px)" }}
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            onClick={() => dismiss(t.id)}
            className="card pointer-events-auto flex w-full max-w-sm items-center gap-3 border-b-4 px-4 py-3 text-left shadow-2xl"
            style={t.color ? { borderColor: t.color } : undefined}
          >
            {t.emoji && <span className="text-2xl">{t.emoji}</span>}
            <span className="min-w-0">
              <span className="block text-sm font-extrabold">{t.title}</span>
              {t.description && <span className="block text-xs text-muted">{t.description}</span>}
            </span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
