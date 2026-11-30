"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Free hai?",
    a: "Haan, HaqDaar 100% free hai. Koi subscription ya hidden charge nahi hai.",
  },
  {
    q: "Data kahan store hota hai?",
    a: "Aapka profile, chat aur claims sirf aapke browser ke localStorage mein save hota hai. Koi server database nahi hai.",
  },
  {
    q: "Kitna accurate hai?",
    a: "Matching deterministic TypeScript rules se hoti hai, AI numbers guess nahi karta. Yeh indicative eligibility hai — final confirmation official portal par karein.",
  },
  {
    q: "Konsi languages support karta hai?",
    a: "Aap Hinglish, Hindi (hi-IN), ya English mein bol aur type kar sakte hain.",
  },
  {
    q: "Kya yeh official government app hai?",
    a: "Nahi. HaqDaar ek independent prototype hai aur kisi bhi government body se affiliated nahi hai. Har scheme ke saath official portal link diya gaya hai.",
  },
];

export function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="w-full bg-[#FFF6E5] py-16 sm:py-24 text-[#111015]">
      <div className="mx-auto max-w-4xl px-6 md:px-10 space-y-6">
        <h2 className="text-center font-display uppercase tracking-tight text-[clamp(40px,7vw,92px)]">
          SAWAAL &amp; JAWAAB
        </h2>

        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div
              key={item.q}
              className="rounded-2xl border-[3px] border-[#111015] bg-white shadow-[5px_5px_0_#111015]"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                aria-expanded={openIdx === idx}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-base font-extrabold"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-5 w-5 transition-transform ${
                    openIdx === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIdx === idx && (
                <div className="border-t-2 border-[#111015]/15 px-5 py-4 text-sm font-medium text-[#111015]/85">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
