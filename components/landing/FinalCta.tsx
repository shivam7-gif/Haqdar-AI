"use client";

import dynamic from "next/dynamic";
import { PillButton } from "@/components/landing/PillButton";
import { Magnet } from "@/components/reactbits/Magnet";
import { StarBorder } from "@/components/reactbits/StarBorder";
import { TextPressure } from "@/components/reactbits/TextPressure";
import { routes } from "@/lib/routes";

const Aurora = dynamic(() => import("@/components/reactbits/Aurora"), {
  ssr: false,
});

export function FinalCta() {
  return (
    <section className="relative w-full overflow-hidden bg-[#111015] py-28 sm:py-36 text-center text-[#FFF6E5]">
      <Aurora />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 md:px-10">
        <h2 className="font-display uppercase leading-[0.9] tracking-tight text-[clamp(52px,10vw,148px)]">
          <TextPressure text="BOLO. DEKHO. CLAIM KARO." />
        </h2>

        <div className="mt-10 flex justify-center">
          <Magnet>
            <StarBorder>
              <PillButton
                href={routes.app({ autolisten: true })}
                variant="lime"
                ariaLabel="Bolna shuru karo"
              >
                Bolna shuru karo
              </PillButton>
            </StarBorder>
          </Magnet>
        </div>
      </div>
    </section>
  );
}
