"use client";

import { useEffect, useState } from "react";
import { animate } from "framer-motion";

interface CounterProps {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

export function Counter({
  target,
  prefix = "₹",
  suffix = "",
  duration = 0.9,
}: CounterProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, target, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [target, duration]);

  return (
    <span>
      {prefix}
      {display.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}
