"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { UserCheck } from "lucide-react";
import { PillButton } from "@/components/landing/PillButton";
import { DecryptedText } from "@/components/reactbits/DecryptedText";
import { TiltedCard } from "@/components/reactbits/TiltedCard";
import { routes } from "@/lib/routes";

const PERSONAS = [
  {
    key: "shopkeeper",
    title: "SHOPKEEPER • INDORE",
    img: "/images/landing/persona-shopkeeper.jpg",
    alt: "Indore mobile repair shopkeeper (illustrative)",
    quote:
      "Main Indore mein mobile repair shop chalata hoon aur beti 8th class mein hai.",
    badgeBg: "bg-[#FF7AC6]",
  },
  {
    key: "employee",
    title: "EMPLOYEE • GURUGRAM",
    img: "/images/landing/persona-employee.jpg",
    alt: "Gurugram salaried office employee (illustrative)",
    quote:
      "Main Gurugram mein private job karta hoon, PF kat-ta hai, HDFC salary account hai aur pichle mahine shaadi hui hai.",
    badgeBg: "bg-[#7DE3FF]",
  },
];

const WHO_ELSE = [
  {
    label: "Student Parent",
    img: "/images/landing/who-student-parent.jpg",
    tag: "education",
  },
  {
    label: "Farmer",
    img: "/images/landing/who-farmer.jpg",
    tag: "business",
  },
  {
    label: "Home-maker",
    img: "/images/landing/who-homemaker.jpg",
    tag: "business",
  },
  {
    label: "Senior Citizen",
    img: "/images/landing/who-senior.jpg",
    tag: "insurance",
  },
];

function SafeThumb({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <div
        className={`flex items-center justify-center bg-[#FFF6E5] text-[#111015]/50 ${className}`}
      >
        <UserCheck className="h-7 w-7" />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={320}
      height={220}
      onError={() => setErr(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function PersonaCards() {
  return (
    <section className="w-full bg-[#FFF6E5] py-24 sm:py-32 text-[#111015]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 space-y-12">
        <div className="text-center">
          <h2 className="font-display uppercase tracking-tight leading-[0.95] text-[clamp(40px,7vw,108px)]">
            ISKE LIYE <span className="underline decoration-[#BEFF00] decoration-8">BANA HAI</span>
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {PERSONAS.map((p) => (
            <TiltedCard key={p.key} maxTilt={5}>
              <div className="flex h-full flex-col justify-between rounded-3xl border-[3px] border-[#111015] bg-white p-6 shadow-[8px_8px_0_#111015]">
                <div>
                  <div className="relative overflow-hidden rounded-2xl border-2 border-[#111015]">
                    <SafeThumb
                      src={p.img}
                      alt={p.alt}
                      className="h-52 w-full"
                    />
                    <span className="absolute bottom-2 right-2 rounded-full border border-[#111015] bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase">
                      Illustrative
                    </span>
                  </div>

                  <span
                    className={`mt-4 inline-block rounded-full border-2 border-[#111015] px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${p.badgeBg}`}
                  >
                    {p.title}
                  </span>

                  <p className="mt-3 font-body text-lg sm:text-xl font-bold leading-snug text-[#111015]">
                    &ldquo;<DecryptedText text={p.quote} />&rdquo;
                  </p>
                </div>

                <div className="mt-6">
                  <PillButton
                    href={routes.app({ persona: p.key as "shopkeeper" | "employee" })}
                    variant="lime"
                    ariaLabel={`Try ${p.title}`}
                  >
                    Try this
                  </PillButton>
                </div>
              </div>
            </TiltedCard>
          ))}
        </div>

        {/* 4 smaller "who else" chips */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHO_ELSE.map((w) => (
            <Link
              key={w.label}
              href={routes.explore({ tag: w.tag })}
              className="flex items-center gap-3 rounded-2xl border-[3px] border-[#111015] bg-white p-3 shadow-[4px_4px_0_#111015] transition hover:-translate-y-0.5 hover:bg-[#BEFF00]"
            >
              <SafeThumb
                src={w.img}
                alt={`${w.label} (illustrative)`}
                className="h-12 w-12 shrink-0 rounded-xl border-2 border-[#111015]"
              />
              <div>
                <div className="text-sm font-extrabold">{w.label}</div>
                <div className="text-[11px] font-bold text-[#111015]/65">
                  Explore schemes →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
