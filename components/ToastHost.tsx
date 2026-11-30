"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useHaqDaarStore } from "@/lib/store";

export function ToastHost() {
  const { toasts, dismissToast } = useHaqDaarStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center justify-between gap-3 rounded-2xl border-[3px] border-brand-navy bg-white px-4 py-3 text-xs sm:text-sm font-bold text-brand-navy shadow-[5px_5px_0_#1A1550]"
        >
          <div className="flex items-center gap-2">
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : toast.type === "warning" || toast.type === "error" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-brand-orange" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-brand-indigo" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss toast"
            className="text-brand-navy/60 hover:text-brand-navy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
