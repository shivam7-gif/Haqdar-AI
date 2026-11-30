"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { PillButton } from "@/components/landing/PillButton";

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
    <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="rounded-full border-2 border-brand-navy bg-brand-pink p-4 text-brand-navy shadow-[4px_4px_0_#1A1550]">
        <AlertTriangle className="h-10 w-10" />
      </div>
      <h1 className="mt-5 font-display text-4xl uppercase text-brand-offwhite">
        Kuch Technical Dikkat Aa Gayi
      </h1>
      <p className="mt-2 text-sm font-medium text-brand-offwhite/85">
        Chinta mat karein — aapka data browser mein safe hai. Dobara try karein.
      </p>
      <div className="mt-6">
        <PillButton onClick={reset} variant="lime">
          Try Again
        </PillButton>
      </div>
    </main>
  );
}
