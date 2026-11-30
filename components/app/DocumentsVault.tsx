"use client";

import { Check, FolderLock } from "lucide-react";
import { useHaqDaarStore } from "@/lib/store";
import { MatchedBenefit } from "@/lib/types";

export function DocumentsVault({ benefits }: { benefits: MatchedBenefit[] }) {
  const { ownedDocs, toggleOwnedDoc } = useHaqDaarStore();

  const docCounts = new Map<string, number>();
  for (const b of benefits) {
    for (const d of b.documents) {
      docCounts.set(d, (docCounts.get(d) ?? 0) + 1);
    }
  }

  const entries = Array.from(docCounts.entries()).sort((a, b) => b[1] - a[1]);
  const totalDocs = entries.length;
  const readyCount = entries.filter(([doc]) => ownedDocs.includes(doc)).length;
  const pct = totalDocs > 0 ? Math.round((readyCount / totalDocs) * 100) : 0;

  return (
    <div
      id="docs-vault"
      className="rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FolderLock className="h-5 w-5 text-brand-indigo" />
          <h3 className="font-display text-xl uppercase tracking-wide">
            Documents Vault
          </h3>
        </div>
        <span className="rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-0.5 text-xs font-extrabold">
          {readyCount} of {totalDocs} documents ready
        </span>
      </div>

      <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border-2 border-brand-navy bg-brand-offwhite">
        <div
          className="h-full bg-brand-lime transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      {entries.length === 0 ? (
        <p className="mt-3 text-xs font-semibold text-brand-navy/65">
          Scan complete karne ke baad zaroori documents yahan dikhenge.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {entries.map(([doc, count]) => {
            const owned = ownedDocs.includes(doc);
            return (
              <button
                key={doc}
                type="button"
                onClick={() => toggleOwnedDoc(doc)}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy px-3 py-1 text-xs font-bold transition ${
                  owned
                    ? "bg-brand-lime text-brand-navy"
                    : "bg-brand-offwhite text-brand-navy hover:bg-brand-cyan"
                }`}
              >
                {owned && <Check className="h-3 w-3" />}
                <span>{doc}</span>
                <span className="rounded-full bg-brand-navy/10 px-1.5 py-0.5 text-[10px] font-extrabold">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
