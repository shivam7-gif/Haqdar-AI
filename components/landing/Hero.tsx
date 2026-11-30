"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Mouse } from "lucide-react";
import { FloatingNav } from "@/components/landing/FloatingNav";
import { PhotoSticker } from "@/components/landing/PhotoSticker";
import { PillButton } from "@/components/landing/PillButton";
import { Sticker } from "@/components/landing/Sticker";
import { DotGrid } from "@/components/reactbits/DotGrid";
import { Magnet } from "@/components/reactbits/Magnet";
import { RotatingText } from "@/components/reactbits/RotatingText";
import { ShinyText } from "@/components/reactbits/ShinyText";
import { SplitText } from "@/components/reactbits/SplitText";
import { StarBorder } from "@/components/reactbits/StarBorder";
import { routes } from "@/lib/routes";

const ROTATING_AUDIENCES = [
  "Shopkeepers ke liye",
  "Naukri-pesha logon ke liye",
  "Parivaar ke liye",
  "Students ke liye",
];

export function Hero() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative min-h-[92vh] w-full overflow-hidden bg-[#FFF6E5] text-[#111015] pb-20">
      <DotGrid />
      <FloatingNav />

      <div className="relative mx-auto max-w-[1280px] px-6 md:px-10 pt-10 sm:pt-14 pb-12 text-center">
        {/* Colored Stickers */}
        <Sticker
          shape="starburst"
          color="pink"
          rotate={-10}
          floatDelay={0.1}
          className="hidden sm:flex absolute left-4 top-2 lg:left-8 lg:top-4 h-28 w-28 z-20"
        >
          <div className="text-xl font-black leading-none">₹40k+</div>
          <div className="mt-0.5 text-[10px] font-bold leading-tight">
            avg hidden fayde
          </div>
        </Sticker>

        <Sticker
          shape="pill"
          color="lime"
          rotate={-10}
          floatDelay={0.3}
          className="absolute right-4 top-0 lg:right-24 lg:top-2 z-20 text-xs border-2 border-[#111015]"
        >
          Bilkul free
        </Sticker>

        <Sticker
          shape="blob"
          color="orange"
          rotate={8}
          floatDelay={0.5}
          className="hidden lg:flex absolute right-4 top-16 h-28 w-28 z-20"
        >
          <span className="text-sm font-extrabold">India first</span>
        </Sticker>

        <Sticker
          shape="scallop"
          color="white"
          rotate={-6}
          floatDelay={0.7}
          className="hidden md:flex absolute left-10 bottom-6 h-28 w-28 z-20"
        >
          <div className="text-xl font-black leading-none">30+</div>
          <div className="text-[10px] font-bold">schemes</div>
        </Sticker>

        <Sticker
          shape="circle"
          color="cyan"
          rotate={6}
          floatDelay={0.9}
          className="hidden md:flex absolute right-14 bottom-4 h-28 w-28 z-20"
        >
          <span className="text-xs font-extrabold">Hinglish voice</span>
        </Sticker>

        {/* 3 Photo Cutout Stickers (desktop/tablet) */}
        <PhotoSticker
          src="/images/landing/hero-shopkeeper.jpg"
          alt="Indore mobile repair shopkeeper (illustrative)"
          caption="Illustrative"
          rotate={-6}
          blobColor="#FF7AC6"
          width={124}
          height={124}
          className="hidden xl:block absolute left-2 top-36 z-20"
        />
        <PhotoSticker
          src="/images/landing/hero-employee.jpg"
          alt="Young Indian office professional (illustrative)"
          caption="Illustrative"
          rotate={6}
          blobColor="#7DE3FF"
          width={124}
          height={124}
          className="hidden xl:block absolute right-2 top-44 z-20"
        />
        <PhotoSticker
          src="/images/landing/hero-family.jpg"
          alt="Indian family at home (illustrative)"
          caption="Illustrative"
          rotate={-4}
          blobColor="#BEFF00"
          width={116}
          height={116}
          className="hidden xl:block absolute left-36 bottom-0 z-20"
        />

        {/* Single H1 Headline */}
        <h1 className="relative z-10 mx-auto max-w-5xl font-display uppercase tracking-tight text-[#111015] leading-[0.9] text-[clamp(56px,10.5vw,160px)]">
          <span className="block">
            <SplitText text="AAPKA HAQ," delay={0} />
          </span>
          <span className="block">
            <SplitText text="AAPKI AWAAZ SE" delay={0.12} />
          </span>
          <span className="block mt-1">
            <span>PAAO </span>
            <motion.span
              initial={prefersReduced ? false : { scaleX: 0.2, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.35, ease: "easeOut" }}
              style={{ transformOrigin: "left" }}
              className="inline-block rounded-2xl border-[3px] border-[#111015] bg-[#BEFF00] px-4 py-1 shadow-[6px_6px_0_#111015]"
            >
              <ShinyText>APNA PAISA.</ShinyText>
            </motion.span>
          </span>
        </h1>

        {/* Subheadline */}
        <p className="relative z-10 mx-auto mt-7 max-w-[680px] font-body text-[18px] sm:text-[21px] font-semibold text-[#111015]/85 leading-relaxed">
          Sarkari schemes aur corporate perks jo aap claim hi nahi karte. Bas 20
          second bolo, hum dhoondh denge. Zero forms, zero login.
        </p>

        {/* CTA Pills */}
        <div className="relative z-10 mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Magnet>
            <StarBorder>
              <PillButton
                href={routes.app({ autolisten: true })}
                variant="lime"
                ariaLabel="Bolna shuru karo — start voice scan"
              >
                Bolna shuru karo
              </PillButton>
            </StarBorder>
          </Magnet>

          <Magnet>
            <PillButton
              href={routes.demo}
              variant="white"
              ariaLabel="Demo dekhein"
            >
              Demo dekhein
            </PillButton>
          </Magnet>
        </div>

        {/* Rotating Tagline */}
        <div className="relative z-10 mt-5 flex items-center justify-center gap-2 font-body text-sm sm:text-base font-extrabold text-[#111015]/80">
          <span>Bana hai:</span>
          <span className="rounded-full border-2 border-[#111015] bg-white px-3 py-0.5 text-[#111015]">
            <RotatingText texts={ROTATING_AUDIENCES} />
          </span>
        </div>

        {/* Animated Scroll Hint */}
        <div className="mt-10 flex flex-col items-center justify-center gap-1 text-[#111015]/60">
          <Mouse className="h-5 w-5" />
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </div>
      </div>

      {/* Fixed bottom-right Wispr Flow pill */}
      <Link
        href={routes.about}
        className="fixed bottom-4 right-4 z-40 rounded-full border-2 border-[#111015] bg-white px-3.5 py-1.5 font-body text-xs font-extrabold text-[#111015] shadow-[3px_3px_0_#111015] transition hover:-translate-y-0.5 hover:bg-[#BEFF00]"
      >
        Built with Wispr Flow 🎙️
      </Link>
    </section>
  );
}
