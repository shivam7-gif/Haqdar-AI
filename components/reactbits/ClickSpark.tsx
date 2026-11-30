"use client";

import { ReactNode, useCallback, useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  angle: number;
  startTime: number;
}

export function ClickSpark({
  sparkColor = "#BEFF00",
  sparkCount = 8,
  sparkRadius = 22,
  duration = 420,
  children,
}: {
  sparkColor?: string;
  sparkCount?: number;
  sparkRadius?: number;
  duration?: number;
  children: ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const draw = (now: number) => {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        sparksRef.current = sparksRef.current.filter(
          (s) => now - s.startTime < duration
        );
        for (const s of sparksRef.current) {
          const progress = (now - s.startTime) / duration;
          const dist = progress * sparkRadius;
          const len = (1 - progress) * 8;
          const x1 = s.x + Math.cos(s.angle) * dist;
          const y1 = s.y + Math.sin(s.angle) * dist;
          const x2 = s.x + Math.cos(s.angle) * (dist + len);
          const y2 = s.y + Math.sin(s.angle) * (dist + len);
          ctx.strokeStyle = sparkColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [duration, sparkColor, sparkRadius]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const now = performance.now();
      for (let i = 0; i < sparkCount; i++) {
        sparksRef.current.push({
          x: e.clientX,
          y: e.clientY,
          angle: (2 * Math.PI * i) / sparkCount,
          startTime: now,
        });
      }
    },
    [sparkCount]
  );

  return (
    <div onClick={handleClick} className="relative">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-50"
        aria-hidden="true"
      />
      {children}
    </div>
  );
}
