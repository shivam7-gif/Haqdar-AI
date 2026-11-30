"use client";

import { GitCompare, X } from "lucide-react";
import { useHaqDaarStore } from "@/lib/store";

export function CompareBar({ onOpenCompare }: { onOpenCompare: () => void }) {
  const { compareIds, clearCompare } = useHaqDaarStore();

  if (compareIds.length === 0) return null;

  return (
    <div className="fixed bottom-16 md:bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border-[3px] border-brand-navy bg-brand-navy px-4 py-2 text-white shadow-[5px_5px_0_#BEFF00]">
      <span className="text-xs font-extrabold">
        {compareIds.length} selected
      </span>
      <button
        type="button"
        disabled={compareIds.length < 2}
        onClick={onOpenCompare}
        className="inline-flex items-center gap-1.5 rounded-full bg-brand-lime px-3.5 py-1 text-xs font-extrabold text-brand-navy disabled:opacity-50"
      >
        <GitCompare className="h-3.5 w-3.5" />
        Compare ({compareIds.length})
      </button>
      <button
        type="button"
        onClick={clearCompare}
        aria-label="Clear compare selection"
        className="text-white/70 hover:text-brand-pink"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
