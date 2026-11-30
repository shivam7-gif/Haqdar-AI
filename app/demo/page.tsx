"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Building2, Landmark, Play, RotateCcw, Volume2 } from "lucide-react";
import { BenefitCard } from "@/components/BenefitCard";
import { ClaimPanel } from "@/components/ClaimPanel";
import { Counter } from "@/components/Counter";
import { MicButton } from "@/components/MicButton";
import { matchBenefits } from "@/lib/matcher";
import { ClaimGuide, MatchedBenefit, MatchSummary, Profile } from "@/lib/types";

const SCRIPTS = {
  shopkeeper: {
    label: "Shopkeeper (Indore)",
    transcript:
      "Main Indore mein mobile repair shop chalata hoon aur beti 8th class mein hai.",
    audioPlaceholder: "/audio/todo-shopkeeper-demo.mp3",
    claimNumber: 1,
    bg: "bg-brand-pink text-brand-navy",
  },
  employee: {
    label: "Employee (Gurugram)",
    transcript:
      "Main Gurugram mein private job karta hoon, PF kat-ta hai, HDFC salary account hai aur pichle mahine shaadi hui hai.",
    audioPlaceholder: "/audio/todo-employee-demo.mp3",
    claimNumber: 2,
    bg: "bg-brand-cyan text-brand-navy",
  },
};

export default function DemoModePage() {
  const [activePersona, setActivePersona] = useState<
    "shopkeeper" | "employee" | null
  >(null);
  const [typedText, setTypedText] = useState("");
  const [phase, setPhase] = useState<
    "idle" | "listening" | "radar" | "claiming"
  >("idle");
  const [summary, setSummary] = useState<MatchSummary | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeTab, setActiveTab] = useState<"govt" | "private">("govt");
  const [commandPreview, setCommandPreview] = useState("");

  const [selectedBenefit, setSelectedBenefit] = useState<MatchedBenefit | null>(
    null
  );
  const [claimGuide, setClaimGuide] = useState<ClaimGuide | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const resetDemo = useCallback(() => {
    clearTimers();
    setActivePersona(null);
    setTypedText("");
    setPhase("idle");
    setSummary(null);
    setProfile(null);
    setCommandPreview("");
    setSelectedBenefit(null);
    setClaimGuide(null);
  }, [clearTimers]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const runScriptedDemo = useCallback(
    async (key: "shopkeeper" | "employee") => {
      resetDemo();
      const script = SCRIPTS[key];
      setActivePersona(key);
      setPhase("listening");

      const words = script.transcript.split(" ");
      words.forEach((_, idx) => {
        const t = window.setTimeout(() => {
          setTypedText(words.slice(0, idx + 1).join(" "));
        }, idx * 140);
        timersRef.current.push(t);
      });

      const extractDelay = words.length * 140 + 400;

      const t1 = window.setTimeout(async () => {
        const res = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: script.transcript }),
        });
        const data = (await res.json()) as { profile: Profile };
        const matched = matchBenefits(data.profile);
        setProfile(data.profile);
        setSummary(matched);
        setActiveTab(key === "employee" ? "private" : "govt");
        setPhase("radar");

        const t2 = window.setTimeout(async () => {
          setCommandPreview(
            `Voice command: "Number ${script.claimNumber} claim karo"`
          );
          const target =
            matched.matched.find(
              (b) => b.display_number === script.claimNumber
            ) ?? matched.matched[0];
          if (!target) return;

          setSelectedBenefit(target);
          setPhase("claiming");

          const cRes = await fetch("/api/claim", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ benefit: target, profile: data.profile }),
          });
          const cData = (await cRes.json()) as { guide: ClaimGuide };
          setClaimGuide(cData.guide);
        }, 1800);
        timersRef.current.push(t2);
      }, extractDelay);

      timersRef.current.push(t1);
    },
    [resetDemo]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === "d" &&
        document.activeElement?.tagName !== "INPUT"
      ) {
        if (phase === "idle") {
          runScriptedDemo("shopkeeper");
        } else {
          resetDemo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, resetDemo, runScriptedDemo]);

  const tabItems = summary
    ? [...summary.matched, ...summary.maybe].filter(
        (b) => b.category === activeTab
      )
    : [];

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-0.5 text-xs font-extrabold text-brand-navy">
            Presentation Mode (Press D to toggle)
          </span>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl uppercase tracking-tight text-brand-offwhite">
            90-SECOND SCRIPTED DEMO
          </h1>
        </div>
        <button
          type="button"
          onClick={resetDemo}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-white px-4 py-2 text-xs font-extrabold text-brand-navy shadow-[3px_3px_0_#1A1550] hover:bg-brand-pink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset demo
        </button>
      </div>

      {/* Persona Launchers + Audio Fallback */}
      <div className="grid gap-5 md:grid-cols-2">
        {(["shopkeeper", "employee"] as const).map((key) => {
          const item = SCRIPTS[key];
          return (
            <div
              key={key}
              className={`rounded-3xl border-[3px] border-brand-navy p-5 shadow-[6px_6px_0_#1A1550] transition ${
                activePersona === key ? "ring-4 ring-brand-lime" : ""
              } ${item.bg}`}
            >
              <div className="font-display text-2xl uppercase">
                {item.label}
              </div>
              <p className="mt-1.5 text-xs font-bold opacity-85">
                “{item.transcript}”
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => runScriptedDemo(key)}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-brand-lime px-4 py-2 text-xs font-extrabold text-brand-navy shadow-[2px_2px_0_#1A1550]"
                >
                  <Play className="h-3.5 w-3.5" />
                  Autoplay Script
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const audio = new Audio(item.audioPlaceholder);
                    audio.play().catch(() => {
                      // TODO: Add recorded mp3 files in public/audio/
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-white px-3 py-2 text-xs font-bold text-brand-navy"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Play recorded audio (TODO)
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Simulated Mic + Transcript */}
      {phase !== "idle" && (
        <section className="rounded-3xl border-[3px] border-brand-navy bg-white p-6 text-center text-brand-navy shadow-[6px_6px_0_#1A1550] space-y-4">
          <MicButton
            size="md"
            listening={phase === "listening"}
            onClick={() => {}}
          />
          <p className="mx-auto max-w-2xl text-base font-bold text-brand-navy">
            {typedText || "..."}
          </p>
          {commandPreview && (
            <div className="inline-block rounded-full border-2 border-brand-navy bg-brand-lime px-4 py-1 text-xs font-extrabold text-brand-navy">
              {commandPreview}
            </div>
          )}
        </section>
      )}

      {/* Radar Preview */}
      {summary && profile && (
        <section className="space-y-4">
          <div className="rounded-3xl border-[3px] border-brand-navy bg-brand-lime p-6 text-center text-brand-navy shadow-[6px_6px_0_#1A1550]">
            <div className="font-display text-5xl text-brand-navy">
              <Counter target={summary.total_matched_inr} />
            </div>
            <p className="text-sm font-bold text-brand-navy">
              abhi tak aapne chhoda hai
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-full border-[3px] border-brand-navy bg-brand-navy p-1.5 shadow-[4px_4px_0_#BEFF00]">
            <button
              type="button"
              onClick={() => setActiveTab("govt")}
              className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-extrabold ${
                activeTab === "govt"
                  ? "bg-brand-lime text-brand-navy"
                  : "text-white"
              }`}
            >
              <Landmark className="h-4 w-4" />
              Sarkari Haq
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("private")}
              className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-extrabold ${
                activeTab === "private"
                  ? "bg-brand-lime text-brand-navy"
                  : "text-white"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Private Perks
            </button>
          </div>

          <div className="space-y-4">
            {tabItems.map((b, idx) => (
              <BenefitCard
                key={b.id}
                benefit={b}
                index={idx}
                onClaim={(ben) => setSelectedBenefit(ben)}
              />
            ))}
          </div>
        </section>
      )}

      <ClaimPanel
        benefit={selectedBenefit}
        guide={claimGuide}
        loading={phase === "claiming" && !claimGuide}
        onClose={() => setSelectedBenefit(null)}
        onReplayAudio={() => {}}
      />
    </main>
  );
}
