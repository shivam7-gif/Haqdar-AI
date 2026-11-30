"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function DecryptedText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(text);
      return;
    }
    let frame = 0;
    const totalFrames = Math.min(text.length, 28);
    const id = setInterval(() => {
      frame++;
      const revealed = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split("")
        .map((ch, idx) => {
          if (ch === " " || idx < revealed) return ch;
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join("");
      setDisplay(next);
      if (frame >= totalFrames) {
        clearInterval(id);
        setDisplay(text);
      }
    }, 28);
    return () => clearInterval(id);
  }, [prefersReduced, text]);

  return <span className={className}>{display}</span>;
}
