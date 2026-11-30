"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Shield, Sparkles, Trash2, Volume2 } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { PillButton } from "@/components/landing/PillButton";
import { routes } from "@/lib/routes";
import { useHaqDaarStore } from "@/lib/store";
import { EMPTY_PROFILE, Profile } from "@/lib/types";

const LIFE_EVENTS = [
  { id: "shaadi", label: "Shaadi hui", patch: { marital_status: "married" as const } },
  {
    id: "baby",
    label: "Baby hua",
    patch: { kids: [{ age: 0, class: null }] },
  },
  {
    id: "naya_job",
    label: "Naya job",
    patch: { employer_type: "private" as const, has_pf: true },
  },
  { id: "ghar", label: "Ghar kharida", patch: { owns_home: true } },
  {
    id: "admission",
    label: "Bachche ka admission",
    patch: { kids: [{ age: 8, class: "3rd" }] },
  },
  { id: "retirement", label: "Retirement planning", patch: { age: 55 } },
];

export default function ProfilePage() {
  const {
    profile,
    matchSummary,
    language,
    ttsSpeed,
    setProfileAndMatch,
    setLanguage,
    setTtsSpeed,
    deleteAllData,
    addToast,
  } = useHaqDaarStore();

  const current: Profile = profile ?? EMPTY_PROFILE;
  const [unlockedDelta, setUnlockedDelta] = useState<number | null>(null);

  const applyProfilePatch = (patch: Partial<Profile>) => {
    const prevTotal = matchSummary?.total_matched_inr ?? 0;
    const next: Profile = {
      ...current,
      ...patch,
    };
    const nextSummary = setProfileAndMatch(next);
    const delta = nextSummary.total_matched_inr - prevTotal;
    if (delta > 0) {
      setUnlockedDelta(delta);
      setTimeout(() => setUnlockedDelta(null), 3500);
    }
  };

  const sttProvider = process.env.NEXT_PUBLIC_STT_PROVIDER || "webspeech";
  const ttsProvider = process.env.NEXT_PUBLIC_TTS_PROVIDER || "browser";

  return (
    <AppShell>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl uppercase tracking-tight text-brand-offwhite">
            AAPKA <span className="text-brand-lime">PROFILE</span>
          </h1>
          <p className="text-xs sm:text-sm font-medium text-brand-offwhite/85">
            Yahan details update karein — radar turant recalculate hoga.
          </p>
        </div>

        <PillButton href={routes.app({ autolisten: true })} variant="lime">
          Re-scan with voice
        </PillButton>
      </div>

      {/* Unlocked Delta Banner */}
      <AnimatePresence>
        {unlockedDelta !== null && unlockedDelta > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 rounded-2xl border-[3px] border-brand-navy bg-brand-lime px-4 py-3 text-sm font-extrabold text-brand-navy shadow-[4px_4px_0_#1A1550]"
          >
            <Sparkles className="h-4 w-4" />
            +₹{unlockedDelta.toLocaleString("en-IN")} new benefits unlocked!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Life Events Quick Toggles */}
      <section className="rounded-3xl border-[3px] border-brand-navy bg-brand-pink p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
        <h2 className="font-display text-xl uppercase tracking-wide">
          Life Events Quick-Toggle
        </h2>
        <p className="mt-1 text-xs font-bold text-brand-navy/80">
          Tap karein aur dekhein kaunse naye haq unlock hote hain:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LIFE_EVENTS.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => {
                applyProfilePatch(ev.patch);
                addToast(`Applied "${ev.label}"`, "success");
              }}
              className="rounded-full border-2 border-brand-navy bg-white px-3.5 py-1.5 text-xs font-extrabold text-brand-navy shadow-[2px_2px_0_#1A1550] hover:bg-brand-lime transition"
            >
              + {ev.label}
            </button>
          ))}
        </div>
      </section>

      {/* Editable Profile Form */}
      <section className="rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550] space-y-4">
        <h2 className="font-display text-xl uppercase tracking-wide">
          Profile Details
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-bold text-brand-navy/80">
            City
            <input
              type="text"
              value={current.city ?? ""}
              onChange={(e) =>
                applyProfilePatch({ city: e.target.value || null })
              }
              placeholder="e.g. Indore, Gurugram"
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            />
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            State
            <input
              type="text"
              value={current.state ?? ""}
              onChange={(e) =>
                applyProfilePatch({ state: e.target.value || null })
              }
              placeholder="e.g. Madhya Pradesh"
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            />
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            Occupation
            <input
              type="text"
              value={current.occupation ?? ""}
              onChange={(e) =>
                applyProfilePatch({ occupation: e.target.value || null })
              }
              placeholder="e.g. Mobile repair shop"
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            />
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            Employer Type
            <select
              value={current.employer_type ?? ""}
              onChange={(e) =>
                applyProfilePatch({
                  employer_type: (e.target.value || null) as Profile["employer_type"],
                })
              }
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            >
              <option value="">Unknown</option>
              <option value="private">Private</option>
              <option value="govt">Govt</option>
              <option value="self_employed">Self Employed</option>
              <option value="unemployed">Unemployed</option>
            </select>
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            Monthly Income (₹)
            <input
              type="number"
              value={current.approx_monthly_income ?? ""}
              onChange={(e) =>
                applyProfilePatch({
                  approx_monthly_income: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
              placeholder="e.g. 25000"
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            />
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            Age
            <input
              type="number"
              value={current.age ?? ""}
              onChange={(e) =>
                applyProfilePatch({
                  age: e.target.value ? Number(e.target.value) : null,
                })
              }
              placeholder="e.g. 32"
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            />
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            Bank
            <input
              type="text"
              value={current.bank ?? ""}
              onChange={(e) =>
                applyProfilePatch({ bank: e.target.value || null })
              }
              placeholder="e.g. HDFC, SBI"
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            />
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            Card Type
            <input
              type="text"
              value={current.card_type ?? ""}
              onChange={(e) =>
                applyProfilePatch({ card_type: e.target.value || null })
              }
              placeholder="e.g. debit, credit, rupay"
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            />
          </label>

          <label className="block text-xs font-bold text-brand-navy/80">
            Marital Status
            <select
              value={current.marital_status ?? ""}
              onChange={(e) =>
                applyProfilePatch({
                  marital_status: (e.target.value || null) as Profile["marital_status"],
                })
              }
              className="mt-1 w-full rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-sm font-semibold text-brand-navy focus:outline-none"
            >
              <option value="">Unknown</option>
              <option value="single">Single</option>
              <option value="married">Married</option>
              <option value="widowed">Widowed</option>
              <option value="divorced">Divorced</option>
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-4 pt-4 text-xs font-extrabold text-brand-navy">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={current.has_pf === true}
                onChange={(e) => applyProfilePatch({ has_pf: e.target.checked })}
                className="h-4 w-4 accent-brand-navy"
              />
              PF Active
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={current.has_esic === true}
                onChange={(e) =>
                  applyProfilePatch({ has_esic: e.target.checked })
                }
                className="h-4 w-4 accent-brand-navy"
              />
              ESIC Active
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={current.owns_home === true}
                onChange={(e) =>
                  applyProfilePatch({ owns_home: e.target.checked })
                }
                className="h-4 w-4 accent-brand-navy"
              />
              Owns Home
            </label>
          </div>
        </div>
      </section>

      {/* Voice & Language Settings */}
      <section className="rounded-3xl border-[3px] border-brand-navy bg-brand-cyan p-5 text-brand-navy shadow-[6px_6px_0_#1A1550] space-y-4">
        <h2 className="flex items-center gap-2 font-display text-xl uppercase tracking-wide">
          <Volume2 className="h-5 w-5" />
          Language & Voice Settings
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-xs font-extrabold mb-1.5">Language</div>
            <div className="flex gap-2">
              {(["hinglish", "english"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-full border-2 border-brand-navy px-4 py-1.5 text-xs font-extrabold capitalize ${
                    language === lang
                      ? "bg-brand-lime text-brand-navy"
                      : "bg-white text-brand-navy"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold mb-1.5">
              <span>TTS Speed</span>
              <span>{ttsSpeed}x</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="1.4"
              step="0.1"
              value={ttsSpeed}
              onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
              className="w-full accent-brand-navy"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-bold pt-1">
          <span>STT Provider: {sttProvider}</span>
          <span>•</span>
          <span>TTS Provider: {ttsProvider}</span>
        </div>
      </section>

      {/* Privacy Panel */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550] sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Shield className="h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <h2 className="text-sm font-extrabold">
              Data sirf aapke browser mein hai
            </h2>
            <p className="text-xs font-medium text-brand-navy/75">
              Koi login nahi, koi server database nahi. Sab kuch localStorage
              mein save hota hai.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            deleteAllData();
            addToast("All browser data deleted.", "info");
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-brand-navy bg-brand-orange px-4 py-2 text-xs font-extrabold text-white shadow-[3px_3px_0_#1A1550]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete all my data
        </button>
      </section>
      </main>
    </AppShell>
  );
}
