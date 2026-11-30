"use client";

import Link from "next/link";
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
          className="flex items-center justify-between gap-3 rounded-2xl border-[3px] border-[#111015] bg-white px-4 py-3 text-xs sm:text-sm font-bold text-[#111015] shadow-[5px_5px_0_#111015]"
        >
          <div className="flex items-center gap-2 min-w-0">
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : toast.type === "warning" || toast.type === "error" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF5A36]" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-[#111015]" />
            )}
            <span className="truncate">{toast.message}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {toast.actionLabel && toast.actionHref && (
              <Link
                href={toast.actionHref}
                onClick={() => dismissToast(toast.id)}
                className="rounded-full border-[1.5px] border-[#111015] bg-[#BEFF00] px-2.5 py-1 text-[11px] font-extrabold text-[#111015] hover:brightness-95"
              >
                {toast.actionLabel}
              </Link>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss toast"
              className="text-[#111015]/60 hover:text-[#111015]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
