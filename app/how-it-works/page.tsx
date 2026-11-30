"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  Cpu,
  ExternalLink,
  FileCheck,
  Mic,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import benefitsData from "@/data/benefits.json";
import { Benefit } from "@/lib/types";

const allBenefits = benefitsData as Benefit[];

const PIPELINE = [
  {
    label: "Voice (Hinglish)",
    sub: "Web Speech / Sarvam / Groq",
    icon: Mic,
    bg: "bg-brand-pink text-brand-navy",
  },
  {
    label: "Structured Profile",
    sub: "Strict Zod JSON, no guessing",
    icon: Sparkles,
    bg: "bg-brand-cyan text-brand-navy",
  },
  {
    label: "Rule Engine",
    sub: "Deterministic TypeScript matcher",
    icon: Cpu,
    bg: "bg-brand-lime text-brand-navy",
  },
  {
    label: "Claim Kit",
    sub: "3 steps + WhatsApp + HR email",
    icon: FileCheck,
    bg: "bg-brand-orange text-white",
  },
];

const FAQS = [
  {
    q: "Is HaqDaar free?",
    a: "Haan, bilkul free hai. HaqDaar ek public-interest prototype hai jo aapko aapke haq aur perks dhoondhne mein madad karta hai.",
  },
  {
    q: "Is my data stored on a server?",
    a: "Nahi. Aapka profile, chat history aur claims tracker sirf aapke browser ke localStorage mein rehta hai. Koi login ya database nahi hai.",
  },
  {
    q: "How accurate is the eligibility & ₹ amount?",
    a: "Matching 100% deterministic rule engine se hoti hai, AI se nahi. Phir bhi har scheme ke official portal par final eligibility confirm karna zaroori hai.",
  },
  {
    q: "Which languages are supported?",
    a: "Aap Hinglish, Hindi (hi-IN), ya English mein bol aur type kar sakte hain.",
  },
];

export default function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="mx-auto max-w-5xl space-y-12 px-4 py-8 sm:py-10">
      <section className="text-center">
        <h1 className="font-display text-4xl sm:text-6xl uppercase tracking-tight text-brand-offwhite">
          HOW <span className="text-brand-lime">HAQDAAR</span> WORKS
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm sm:text-base font-medium text-brand-offwhite/90">
          Voice se structured profile, aur deterministic rule engine se verified
          ₹ radar.
        </p>
      </section>

      {/* Animated Architecture Diagram */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PIPELINE.map((node, i) => {
          const Icon = node.icon;
          return (
            <motion.div
              key={node.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`rounded-3xl border-[3px] border-brand-navy p-5 text-center shadow-[6px_6px_0_#1A1550] ${node.bg}`}
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-brand-navy bg-white text-brand-navy">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-display text-xl uppercase tracking-wide">
                {node.label}
              </h2>
              <p className="mt-1 text-xs font-bold opacity-85">{node.sub}</p>
            </motion.div>
          );
        })}
      </section>

      {/* Why not just ask an AI? */}
      <section className="rounded-3xl border-[3px] border-brand-navy bg-brand-lime p-6 text-brand-navy shadow-[6px_6px_0_#1A1550]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-7 w-7 shrink-0 text-brand-navy" />
          <div>
            <h2 className="font-display text-2xl uppercase">
              Why not just ask an AI?
            </h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed">
              General chatbots aksar ₹ amounts aur eligibility rules guess
              (hallucinate) kar lete hain. HaqDaar mein LLM sirf aapki baat ko
              structured JSON mein badalta hai. Uske baad{" "}
              <strong>matching 100% deterministic TypeScript rules</strong> se
              hoti hai — agar koi field unknown (<code>null</code>) hai, toh woh
              assume nahi hota, balki <strong>&ldquo;Check karein&rdquo;</strong>{" "}
              mein dikhta hai.
            </p>
          </div>
        </div>
      </section>

      {/* Data Sources & Verification Table */}
      <section className="space-y-3">
        <h2 className="font-display text-3xl uppercase text-brand-offwhite">
          Data Sources &amp; Verification Status
        </h2>
        <div className="overflow-x-auto rounded-3xl border-[3px] border-brand-navy bg-white text-brand-navy shadow-[6px_6px_0_#1A1550]">
          <table className="w-full text-left text-xs">
            <thead className="border-b-2 border-brand-navy bg-brand-offwhite uppercase font-extrabold">
              <tr>
                <th className="px-4 py-3">Benefit</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Source URL</th>
                <th className="px-4 py-3">Verify Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-navy/10">
              {allBenefits.map((b) => (
                <tr key={b.id} className="hover:bg-brand-offwhite/60">
                  <td className="px-4 py-3 font-extrabold">{b.name}</td>
                  <td className="px-4 py-3 font-bold capitalize">
                    {b.category}
                  </td>
                  <td className="px-4 py-3">
                    {b.source_url !== "TODO_VERIFY" ? (
                      <a
                        href={b.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-brand-indigo hover:underline"
                      >
                        {b.source_url}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="rounded-full bg-brand-pink px-2 py-0.5 font-bold">
                        TODO_VERIFY
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-brand-navy bg-brand-lime px-2.5 py-0.5 text-[11px] font-bold">
                      {b.verify_flag ? "Needs periodic check" : "Verified"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="space-y-3">
        <h2 className="font-display text-3xl uppercase text-brand-offwhite">
          FAQs
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={faq.q}
              className="rounded-3xl border-[3px] border-brand-navy bg-white text-brand-navy shadow-[5px_5px_0_#1A1550]"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-extrabold"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 transition ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="border-t-2 border-brand-navy/10 px-5 py-3.5 text-xs sm:text-sm font-medium text-brand-navy/85">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
