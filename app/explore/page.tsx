"use client";

import { useEffect, useMemo, useState } from "react";
import { Mic, Search } from "lucide-react";
import benefitsData from "@/data/benefits.json";
import { BenefitCard } from "@/components/BenefitCard";
import { matchBenefits } from "@/lib/matcher";
import { useHaqDaarStore } from "@/lib/store";
import { Benefit, MatchedBenefit } from "@/lib/types";
import { captureSpeech } from "@/lib/voice/stt";

const allBenefits = benefitsData as Benefit[];

const TAGS = [
  "all",
  "health",
  "insurance",
  "education",
  "business",
  "housing",
  "family",
] as const;

function getBenefitTags(b: Benefit): string[] {
  const hay = `${b.name} ${b.short_desc}`.toLowerCase();
  const tags: string[] = [];
  if (/health|medical|ayushman|esic|wellness/.test(hay)) tags.push("health");
  if (/insurance|bima|edli|cover|pension/.test(hay)) tags.push("insurance");
  if (/scholarship|school|course|l&d|upskilling/.test(hay)) tags.push("education");
  if (/shop|artisan|loan|svanidhi|vishwakarma/.test(hay)) tags.push("business");
  if (/solar|rooftop|house/.test(hay)) tags.push("housing");
  if (/girl|marriage|family|child|sukanya/.test(hay)) tags.push("family");
  return tags;
}

export default function ExplorePage() {
  const { profile, addToast } = useHaqDaarStore();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | "govt" | "private">("all");
  const [valueRange, setValueRange] = useState<
    "all" | "under25k" | "25k-1l" | "1l+"
  >("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [forMeOnly, setForMeOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"relevance" | "value">("relevance");
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const tagParam = new URLSearchParams(window.location.search).get("tag");
    if (tagParam && (TAGS as readonly string[]).includes(tagParam)) {
      setSelectedTag(tagParam);
    }
  }, []);

  const matchSummary = useMemo(
    () => (profile ? matchBenefits(profile) : null),
    [profile]
  );

  const items: MatchedBenefit[] = useMemo(() => {
    const matchedMap = new Map<string, MatchedBenefit>();
    if (matchSummary) {
      for (const m of [...matchSummary.matched, ...matchSummary.maybe]) {
        matchedMap.set(m.id, m);
      }
    }

    let list: MatchedBenefit[] = allBenefits.map((b, idx) => {
      const m = matchedMap.get(b.id);
      if (m) return m;
      return {
        ...b,
        status: "maybe",
        match_reasons: [],
        unknown_fields: [],
        display_number: idx + 1,
      };
    });

    if (forMeOnly && matchSummary) {
      const ids = new Set([
        ...matchSummary.matched.map((m) => m.id),
        ...matchSummary.maybe.map((m) => m.id),
      ]);
      list = list.filter((b) => ids.has(b.id));
    }

    if (category !== "all") {
      list = list.filter((b) => b.category === category);
    }

    if (valueRange === "under25k") {
      list = list.filter((b) => b.est_value_inr < 25000);
    } else if (valueRange === "25k-1l") {
      list = list.filter(
        (b) => b.est_value_inr >= 25000 && b.est_value_inr <= 100000
      );
    } else if (valueRange === "1l+") {
      list = list.filter((b) => b.est_value_inr > 100000);
    }

    if (selectedTag !== "all") {
      list = list.filter((b) => getBenefitTags(b).includes(selectedTag));
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.short_desc.toLowerCase().includes(q)
      );
    }

    if (sortBy === "value") {
      list = [...list].sort((a, b) => b.est_value_inr - a.est_value_inr);
    } else if (matchSummary) {
      list = [...list].sort((a, b) => {
        const score = (x: MatchedBenefit) =>
          x.status === "matched" ? 2 : x.match_reasons.length > 0 ? 1 : 0;
        return score(b) - score(a);
      });
    }

    return list.map((b, idx) => ({ ...b, display_number: idx + 1 }));
  }, [category, forMeOnly, matchSummary, query, selectedTag, sortBy, valueRange]);

  const handleVoiceSearch = async () => {
    setListening(true);
    try {
      const res = await captureSpeech({
        lang: "hi-IN",
        onInterim: (t) => setQuery(t),
      });
      if (res.transcript) setQuery(res.transcript);
    } catch {
      addToast("Voice search unavailable — type karke search karein.", "warning");
    } finally {
      setListening(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl uppercase tracking-tight text-brand-offwhite">
            EXPLORE <span className="text-brand-lime">ALL {allBenefits.length} BENEFITS</span>
          </h1>
          <p className="text-xs sm:text-sm font-medium text-brand-offwhite/85">
            Saari sarkari yojanaayein aur corporate perks ek jagah.
          </p>
        </div>

        {/* Search + Voice Search */}
        <div className="flex w-full sm:w-96 items-center gap-2 rounded-full border-[3px] border-brand-navy bg-white p-1.5 shadow-[4px_4px_0_#1A1550]">
          <Search className="ml-2 h-4 w-4 text-brand-navy/60" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search schemes or perks..."
            className="flex-1 bg-transparent px-1 py-1 text-sm font-semibold text-brand-navy placeholder:text-brand-navy/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleVoiceSearch}
            aria-label="Voice search"
            className={`rounded-full border-2 border-brand-navy p-2 ${
              listening
                ? "bg-brand-pink text-brand-navy"
                : "bg-brand-lime text-brand-navy hover:bg-brand-cyan"
            }`}
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <section className="flex flex-wrap items-center gap-3 rounded-3xl border-[3px] border-brand-navy bg-white p-4 text-brand-navy shadow-[6px_6px_0_#1A1550]">
        <select
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as "all" | "govt" | "private")
          }
          className="rounded-full border-2 border-brand-navy bg-brand-offwhite px-3.5 py-1.5 text-xs font-extrabold text-brand-navy"
        >
          <option value="all">All Categories</option>
          <option value="govt">Sarkari Haq</option>
          <option value="private">Private Perks</option>
        </select>

        <select
          value={valueRange}
          onChange={(e) =>
            setValueRange(
              e.target.value as "all" | "under25k" | "25k-1l" | "1l+"
            )
          }
          className="rounded-full border-2 border-brand-navy bg-brand-offwhite px-3.5 py-1.5 text-xs font-extrabold text-brand-navy"
        >
          <option value="all">Any ₹ Value</option>
          <option value="under25k">Under ₹25,000</option>
          <option value="25k-1l">₹25,000 – ₹1,00,000</option>
          <option value="1l+">₹1,00,000+</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "relevance" | "value")}
          className="rounded-full border-2 border-brand-navy bg-brand-offwhite px-3.5 py-1.5 text-xs font-extrabold text-brand-navy"
        >
          <option value="relevance">Sort: Relevance</option>
          <option value="value">Sort: Highest ₹ Value</option>
        </select>

        {profile && (
          <label className="flex cursor-pointer items-center gap-2 rounded-full border-2 border-brand-navy bg-brand-lime px-3.5 py-1.5 text-xs font-extrabold text-brand-navy">
            <input
              type="checkbox"
              checked={forMeOnly}
              onChange={(e) => setForMeOnly(e.target.checked)}
              className="accent-brand-navy"
            />
            For me only
          </label>
        )}

        <div className="flex flex-wrap gap-1.5 w-full pt-1">
          {TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full border-2 border-brand-navy px-3 py-1 text-xs font-extrabold capitalize transition ${
                selectedTag === tag
                  ? "bg-brand-lime text-brand-navy"
                  : "bg-brand-offwhite text-brand-navy hover:bg-brand-cyan"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      {items.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-brand-navy bg-white p-10 text-center text-sm font-bold text-brand-navy shadow-[6px_6px_0_#1A1550]">
          Koi benefit filter se match nahi hua. Filters clear karke dekhein.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((benefit, idx) => (
            <BenefitCard key={benefit.id} benefit={benefit} index={idx} />
          ))}
        </div>
      )}
    </main>
  );
}
