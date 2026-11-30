"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";

export function TextPressure({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  return (
    <span className={`inline-flex flex-wrap justify-center ${className}`}>
      {text.split("").map((ch, idx) => {
        const dist = hoverIdx === null ? 99 : Math.abs(hoverIdx - idx);
        const scaleY =
          prefersReduced || dist > 2 ? 1 : dist === 0 ? 1.14 : 1.06;
        return (
          <span
            key={idx}
            onMouseEnter={() => setHoverIdx(idx)}
            onMouseLeave={() => setHoverIdx(null)}
            style={{
              transform: `scaleY(${scaleY})`,
              transition: "transform 0.15s ease-out",
            }}
            className="inline-block"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </span>
  );
}
