"use client";

import { History, Trash2 } from "lucide-react";
import { useHaqDaarStore } from "@/lib/store";

export function RecentScans({
  onRestored,
}: {
  onRestored?: () => void;
}) {
  const { recentScans, restoreRecentScan, clearRecentScans, addToast } =
    useHaqDaarStore();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-brand-offwhite/65">
        <span className="flex items-center gap-1">
          <History className="h-3 w-3" />
          Recent scans
        </span>
        {recentScans.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearRecentScans();
              addToast("Scan history cleared", "info");
            }}
            className="inline-flex items-center gap-1 text-[10px] text-brand-pink hover:underline"
          >
            <Trash2 className="h-2.5 w-2.5" />
            Clear history
          </button>
        )}
      </div>

      {recentScans.length === 0 ? (
        <div className="rounded-2xl border border-white/15 bg-white/5 p-2.5 text-[11px] text-brand-offwhite/60">
          Abhi koi scan history nahi hai.
        </div>
      ) : (
        <div className="space-y-1.5">
          {recentScans.map((scan) => (
            <button
              key={scan.id}
              type="button"
              onClick={() => {
                restoreRecentScan(scan.id);
                addToast(`Restored: ${scan.summary}`, "success");
                onRestored?.();
              }}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-left transition hover:border-brand-lime hover:bg-white/10"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-white">
                <span className="truncate">{scan.summary}</span>
                <span className="shrink-0 text-brand-lime">
                  ₹{scan.cashTotal.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="mt-0.5 text-[10px] text-brand-offwhite/60">
                {new Date(scan.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {scan.coverTotal > 0 &&
                  ` • ₹${scan.coverTotal.toLocaleString("en-IN")} cover`}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
