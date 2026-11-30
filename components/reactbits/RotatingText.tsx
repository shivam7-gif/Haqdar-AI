"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export function RotatingText({
  texts,
  intervalMs = 2200,
  className = "",
}: {
  texts: string[];
  intervalMs?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced || texts.length <= 1) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % texts.length);
    }, intervalMs);
    return () => clearInterval(t);
  }, [intervalMs, prefersReduced, texts.length]);

  return (
    <span className={`inline-flex items-center overflow-hidden ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={texts[index]}
          initial={prefersReduced ? false : { y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={prefersReduced ? undefined : { y: -12, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="inline-block"
        >
          {texts[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
