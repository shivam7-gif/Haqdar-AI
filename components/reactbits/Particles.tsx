"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export function Particles({ count = 18 }: { count?: number }) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vy: 0.25 + Math.random() * 0.45,
      size: 14 + Math.random() * 14,
      alpha: 0.12 + Math.random() * 0.22,
    }));

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pts) {
        p.y -= p.vy;
        if (p.y < -24) {
          p.y = canvas.height + 24;
          p.x = Math.random() * canvas.width;
        }
        ctx.fillStyle = `rgba(190, 255, 0, ${p.alpha})`;
        ctx.font = `bold ${Math.round(p.size)}px sans-serif`;
        ctx.fillText("₹", p.x, p.y);
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [count, prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
