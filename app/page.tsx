"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "framer-motion";
import { BenefitsBento } from "@/components/landing/BenefitsBento";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LiveCounter } from "@/components/landing/LiveCounter";
import { MarqueeBand } from "@/components/landing/MarqueeBand";
import { PersonaCards } from "@/components/landing/PersonaCards";
import { PhotoGallery } from "@/components/landing/PhotoGallery";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { StepsStack } from "@/components/landing/StepsStack";
import { TrustBadges } from "@/components/landing/TrustBadges";
import { BlobCursor } from "@/components/reactbits/BlobCursor";
import { ClickSpark } from "@/components/reactbits/ClickSpark";
import { Noise } from "@/components/reactbits/Noise";

export default function LandingPage() {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReduced]);

  return (
    <ClickSpark sparkColor="#BEFF00">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#FFF6E5] text-[#111015]">
        <Noise opacity={0.06} />
        <BlobCursor />

        <Hero />
        <MarqueeBand />
        <ProblemSection />
        <div id="how">
          <StepsStack />
        </div>
        <div id="personas">
          <PersonaCards />
        </div>
        <div id="benefits">
          <BenefitsBento />
        </div>
        <LiveCounter />
        <PhotoGallery />
        <TrustBadges />
        <div id="faq">
          <Faq />
        </div>
        <FinalCta />
        <LandingFooter />
      </div>
    </ClickSpark>
  );
}
