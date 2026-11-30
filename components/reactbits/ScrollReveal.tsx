"use client";

import { motion, useReducedMotion } from "framer-motion";

export function ScrollReveal({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const words = text.split(" ");

  return (
    <p className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={prefersReduced ? false : { opacity: 0.2 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.35, delay: Math.min(idx * 0.025, 0.45) }}
          className="inline-block mr-[0.26em]"
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}
