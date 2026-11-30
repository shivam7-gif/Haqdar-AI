"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, ArrowUpRight, RotateCcw } from "lucide-react";
import { routes } from "@/lib/routes";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[75vh] w-full flex-col items-center justify-center bg-[#FFF6E5] px-6 py-24 text-center text-[#111015]">
      <div className="rounded-full border-[3px] border-[#111015] bg-[#FF7AC6] p-4 text-[#111015] shadow-[4px_4px_0_#111015]">
        <AlertTriangle className="h-9 w-9" />
      </div>
      <h1 className="mt-5 font-display text-4xl sm:text-5xl uppercase tracking-tight">
        Kuch Technical Dikkat Aa Gayi
      </h1>
      <p className="mt-2 max-w-md font-body text-base font-medium text-[#111015]/80">
        Chinta mat karein — aapka data browser mein safe hai.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href={routes.home}
          className="group inline-flex items-center gap-3 rounded-full border-[3px] border-[#111015] bg-[#BEFF00] px-6 py-3 font-body text-base font-extrabold text-[#111015] shadow-[4px_4px_0_#111015] transition hover:-translate-y-0.5"
        >
          <span>Home pe jao</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111015] text-white transition-transform group-hover:rotate-45">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full border-[3px] border-[#111015] bg-white px-5 py-3 font-body text-sm font-extrabold text-[#111015] shadow-[4px_4px_0_#111015]"
        >
          <RotateCcw className="h-4 w-4" />
          Dobara try karein
        </button>
      </div>
    </main>
  );
}
