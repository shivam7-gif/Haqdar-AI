"use client";

import { useState } from "react";
import { Mic, Plus, X } from "lucide-react";
import { COPY, AppLang } from "@/lib/i18n";
import { Profile } from "@/lib/types";

interface ProfileChipsProps {
  profile: Profile;
  lang?: AppLang;
  onUpdateField: (field: keyof Profile, value: unknown) => void;
  onVoiceForField?: (fieldLabel: string) => void;
}

const QUICK_MISSING_FIELDS: Array<{
  key: keyof Profile;
  label: string;
  numeric?: boolean;
  options: Array<{ label: string; value: unknown }>;
}> = [
  {
    key: "approx_monthly_income",
    label: "Income",
    numeric: true,
    options: [
      { label: "₹15,000/mo", value: 15000 },
      { label: "₹25,000/mo", value: 25000 },
      { label: "₹50,000/mo", value: 50000 },
      { label: "₹80,000+/mo", value: 80000 },
    ],
  },
  {
    key: "employer_type",
    label: "Work",
    options: [
      { label: "Private Job", value: "private" },
      { label: "Self Employed", value: "self_employed" },
      { label: "Govt Job", value: "govt" },
    ],
  },
  {
    key: "has_pf",
    label: "PF",
    options: [
      { label: "PF kat-ta hai", value: true },
      { label: "No PF", value: false },
    ],
  },
  {
    key: "card_type",
    label: "Card",
    options: [
      { label: "Debit", value: "debit" },
      { label: "Credit", value: "credit" },
      { label: "RuPay", value: "rupay" },
    ],
  },
  {
    key: "owns_home",
    label: "Home",
    options: [
      { label: "Apna Ghar", value: true },
      { label: "Rented", value: false },
    ],
  },
];

export function ProfileChips({
  profile,
  lang = "hinglish",
  onUpdateField,
  onVoiceForField,
}: ProfileChipsProps) {
  const [editingField, setEditingField] = useState<keyof Profile | null>(null);
  const [customVal, setCustomVal] = useState("");
  const [expanded, setExpanded] = useState(false);
  const t = COPY[lang];

  const knownChips: string[] = [];
  if (profile.city) knownChips.push(profile.city);
  if (profile.occupation) knownChips.push(profile.occupation);
  if (profile.employer_type)
    knownChips.push(profile.employer_type.replace("_", " "));
  if (profile.has_pf === true) knownChips.push("PF Active");
  if (profile.has_esic === true) knownChips.push("ESIC");
  if (profile.bank) knownChips.push(`${profile.bank} Bank`);
  if (profile.card_type) knownChips.push(`${profile.card_type} card`);
  if (profile.marital_status) knownChips.push(profile.marital_status);
  if (profile.kids.length > 0) knownChips.push(`${profile.kids.length} child`);
  if (profile.approx_monthly_income !== null) {
    knownChips.push(
      `₹${profile.approx_monthly_income.toLocaleString("en-IN")}/mo`
    );
  }
  if (profile.owns_home === true) knownChips.push("Own home");

  const missingChips = QUICK_MISSING_FIELDS.filter(
    (item) => profile[item.key] === null
  );

  const visibleKnown = expanded ? knownChips : knownChips.slice(0, 3);
  const visibleMissing = expanded ? missingChips : missingChips.slice(0, 2);
  const hasMore = knownChips.length > 3 || missingChips.length > 2;

  const activeMeta = QUICK_MISSING_FIELDS.find((f) => f.key === editingField);

  return (
    <div className="rounded-2xl border-2 border-[#111015] bg-white p-4 text-[#111015]">
      <div className="flex flex-wrap items-center gap-1.5">
        {visibleKnown.map((chip) => (
          <span
            key={chip}
            className="rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3 py-1 text-xs font-bold text-[#111015]"
          >
            {chip}
          </span>
        ))}
        {visibleMissing.map((item) => (
          <button
            key={String(item.key)}
            type="button"
            onClick={() => {
              setEditingField(editingField === item.key ? null : item.key);
              setCustomVal("");
            }}
            className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-dashed border-[#111015] bg-white px-3 py-1 text-xs font-bold text-[#111015] hover:bg-[#BEFF00]"
          >
            <Plus className="h-3 w-3" strokeWidth={1.75} />
            {item.label}
          </button>
        ))}

        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="ml-auto text-xs font-bold text-[#111015]/70 underline hover:text-[#111015]"
          >
            {expanded ? t.showLess : t.showAll}
          </button>
        )}
      </div>

      {editingField && activeMeta && (
        <div className="mt-3 space-y-2 rounded-2xl border-[1.5px] border-[#111015] bg-[#FFF6E5] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold">{activeMeta.label}:</span>
            {activeMeta.options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  onUpdateField(editingField, opt.value);
                  setEditingField(null);
                }}
                className="rounded-full border-[1.5px] border-[#111015] bg-[#BEFF00] px-3 py-1 text-xs font-bold"
              >
                {opt.label}
              </button>
            ))}
            {onVoiceForField && (
              <button
                type="button"
                onClick={() => {
                  onVoiceForField(activeMeta.label);
                  setEditingField(null);
                }}
                className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold"
              >
                <Mic className="h-3 w-3" strokeWidth={1.75} />
                Voice
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditingField(null)}
              className="ml-auto text-[#111015]/60 hover:text-[#111015]"
              aria-label="Close"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          {activeMeta.numeric && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n = Number(customVal);
                if (!Number.isNaN(n) && n > 0) {
                  onUpdateField(editingField, n);
                  setEditingField(null);
                }
              }}
              className="flex items-center gap-2"
            >
              <input
                type="number"
                value={customVal}
                onChange={(e) => setCustomVal(e.target.value)}
                placeholder="₹ amount..."
                className="w-36 rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full border-[1.5px] border-[#111015] bg-[#111015] px-3 py-1 text-xs font-bold text-white"
              >
                Save
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
