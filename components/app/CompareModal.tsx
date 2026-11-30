"use client";

import { X } from "lucide-react";
import { MatchedBenefit } from "@/lib/types";

interface CompareModalProps {
  open: boolean;
  benefits: MatchedBenefit[];
  onClose: () => void;
}

export function CompareModal({ open, benefits, onClose }: CompareModalProps) {
  if (!open || benefits.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Compare benefits"
    >
      <div className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-3xl border-[4px] border-brand-navy bg-white p-5 sm:p-6 text-brand-navy shadow-[8px_8px_0_#1A1550]">
        <div className="flex items-center justify-between border-b-2 border-brand-navy/15 pb-3">
          <h2 className="font-display text-2xl uppercase">
            Side-by-Side Benefit Comparison
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="rounded-full border-2 border-brand-navy bg-brand-offwhite p-1.5 hover:bg-brand-pink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-brand-navy">
                <th className="py-2 pr-4 font-extrabold uppercase text-brand-navy/60">
                  Field
                </th>
                {benefits.map((b) => (
                  <th key={b.id} className="py-2 px-3 font-extrabold text-sm">
                    {b.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-navy/15">
              <tr>
                <td className="py-3 pr-4 font-bold">Estimated Value</td>
                {benefits.map((b) => (
                  <td
                    key={b.id}
                    className="py-3 px-3 font-display text-xl text-brand-indigo"
                  >
                    ₹{b.est_value_inr.toLocaleString("en-IN")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Type</td>
                {benefits.map((b) => (
                  <td key={b.id} className="py-3 px-3 font-semibold uppercase">
                    {b.type === "cover" ? "Cover (Bima)" : "Cash / Subsidy"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Documents Needed</td>
                {benefits.map((b) => (
                  <td key={b.id} className="py-3 px-3">
                    <ul className="list-disc pl-4 space-y-0.5">
                      {b.documents.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Steps</td>
                {benefits.map((b) => (
                  <td key={b.id} className="py-3 px-3">
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {b.claim_steps_hint.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold">Time to Get</td>
                {benefits.map((b) => (
                  <td key={b.id} className="py-3 px-3 font-semibold">
                    {b.category === "private"
                      ? "1–2 weeks (via HR / Bank)"
                      : "2–4 weeks (via CSC / Portal)"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
