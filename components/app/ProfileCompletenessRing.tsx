"use client";

import { Profile } from "@/lib/types";

const TRACKED_FIELDS: Array<keyof Profile> = [
  "city",
  "occupation",
  "employer_type",
  "approx_monthly_income",
  "bank",
  "card_type",
  "has_pf",
  "marital_status",
  "owns_home",
];

export function computeCompleteness(profile: Profile | null): {
  pct: number;
  missingCount: number;
} {
  if (!profile) return { pct: 0, missingCount: TRACKED_FIELDS.length };
  let filled = 0;
  for (const key of TRACKED_FIELDS) {
    const val = profile[key];
    if (val !== null && val !== undefined && val !== "") {
      filled++;
    }
  }
  const pct = Math.round((filled / TRACKED_FIELDS.length) * 100);
  return { pct, missingCount: TRACKED_FIELDS.length - filled };
}

export function ProfileCompletenessRing({
  profile,
  compact = false,
}: {
  profile: Profile | null;
  compact?: boolean;
}) {
  const { pct, missingCount } = computeCompleteness(profile);
  const r = 16;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
        <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40">
          <circle
            cx="20"
            cy="20"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="4"
          />
          <circle
            cx="20"
            cy="20"
            r={r}
            fill="none"
            stroke="#BEFF00"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`}
          />
        </svg>
        <span className="absolute text-[10px] font-extrabold text-white">
          {pct}%
        </span>
      </div>
      {!compact && (
        <div className="text-[11px] leading-tight">
          <div className="font-extrabold text-brand-lime">{pct}% complete</div>
          <div className="text-brand-offwhite/75">
            {missingCount === 0
              ? "Profile ready!"
              : `${missingCount} fields baaki`}
          </div>
        </div>
      )}
    </div>
  );
}
