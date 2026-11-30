"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, Search, X } from "lucide-react";
import benefitsData from "@/data/benefits.json";
import { routes } from "@/lib/routes";
import { Benefit } from "@/lib/types";

const allBenefits = benefitsData as Benefit[];

interface CommandPaletteProps {
  onRescan: () => void;
  onDeleteData: () => void;
}

export function CommandPalette({
  onRescan,
  onDeleteData,
}: CommandPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = [
      { label: "Go to Home (/)", action: () => router.push(routes.home) },
      { label: "Go to Radar (/app)", action: () => router.push(routes.app()) },
      { label: "Go to My Claims (/claims)", action: () => router.push(routes.claims) },
      { label: "Go to Explore (/explore)", action: () => router.push(routes.explore()) },
      { label: "Go to Profile (/profile)", action: () => router.push(routes.profile) },
      { label: "Action: Dobara scan", action: onRescan },
      { label: "Action: Delete my data", action: onDeleteData },
    ].filter((p) => !q || p.label.toLowerCase().includes(q));

    const matchedBenefits = allBenefits
      .filter((b) => !q || b.name.toLowerCase().includes(q))
      .slice(0, 6)
      .map((b) => ({
        label: `${b.name} (₹${b.est_value_inr.toLocaleString("en-IN")})`,
        action: () => router.push(routes.benefit(b.id)),
      }));

    return [...pages, ...matchedBenefits];
  }, [onDeleteData, onRescan, query, router]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command palette (Ctrl+K)"
        className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-white px-3 py-1 text-xs font-extrabold text-brand-navy shadow-[2px_2px_0_#1A1550] hover:bg-brand-lime"
      >
        <Command className="h-3.5 w-3.5" />
        <span>K</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-brand-navy/70 pt-20 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border-[3px] border-brand-navy bg-white p-4 text-brand-navy shadow-[8px_8px_0_#1A1550]">
            <div className="flex items-center gap-2 border-b-2 border-brand-navy/15 pb-2.5">
              <Search className="h-4 w-4 text-brand-navy/60" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search benefits, jump to pages, or run actions..."
                className="flex-1 bg-transparent text-sm font-bold text-brand-navy focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command palette"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2 max-h-72 space-y-1 overflow-y-auto">
              {results.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    item.action();
                    setOpen(false);
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-brand-lime"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
