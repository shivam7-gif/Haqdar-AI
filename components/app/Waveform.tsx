"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface WaveformProps {
  active: boolean;
  colorClass?: string;
}

export function Waveform({
  active,
  colorClass = "bg-brand-navy",
}: WaveformProps) {
  const prefersReduced = useReducedMotion();
  const [levels, setLevels] = useState<number[]>([0.35, 0.7, 0.5, 0.85, 0.45, 0.65, 0.4]);

  useEffect(() => {
    if (!active || prefersReduced) return;

    let stream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;
    let rafId = 0;
    let cancelled = false;

    async function setupAnalyser() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        audioCtx = new Ctx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (cancelled) return;
          analyser.getByteFrequencyData(data);
          const next = Array.from({ length: 7 }, (_, i) => {
            const val = data[i + 1] ?? 0;
            return Math.max(0.25, Math.min(1, val / 180));
          });
          setLevels(next);
          rafId = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        // Fallback to CSS animation if mic stream not available
      }
    }

    setupAnalyser();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((t) => t.stop());
      audioCtx?.close().catch(() => {});
    };
  }, [active, prefersReduced]);

  if (!active) return null;

  return (
    <div className="flex h-6 items-center justify-center gap-1" aria-hidden="true">
      {levels.map((lvl, idx) => (
        <span
          key={idx}
          className={`w-1.5 rounded-full transition-all duration-100 ${colorClass} ${
            prefersReduced ? "" : "animate-wave-bar"
          }`}
          style={{
            height: `${Math.round(lvl * 22)}px`,
            animationDelay: `${idx * 90}ms`,
          }}
        />
      ))}
    </div>
  );
}
