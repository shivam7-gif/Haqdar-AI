"use client";

import { Counter } from "@/components/Counter";
import { AppDemoLoop } from "@/components/landing/AppDemoLoop";
import { Particles } from "@/components/reactbits/Particles";

export function LiveCounter() {
  return (
    <section className="relative w-full overflow-hidden bg-[#111015] py-24 sm:py-32 text-center text-[#FFF6E5]">
      <Particles count={20} />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="font-display text-[clamp(56px,12vw,144px)] leading-none tracking-tight text-[#BEFF00]">
          <Counter target={40000} prefix="₹ " suffix="+" />
        </div>
        <p className="mt-3 font-body text-[18px] sm:text-[21px] font-bold text-[#FFF6E5]/85">
          Ek typical user ke average hidden benefits (illustrative)
        </p>

        <AppDemoLoop />
      </div>
    </section>
  );
}
