"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Camera } from "lucide-react";
import { TiltedCard } from "@/components/reactbits/TiltedCard";

interface PhotoStickerProps {
  src: string;
  alt: string;
  caption?: string;
  rotate?: number;
  blobColor?: string;
  className?: string;
  width?: number;
  height?: number;
}

export function PhotoSticker({
  src,
  alt,
  caption,
  rotate = 0,
  blobColor = "#FF7AC6",
  className = "",
  width = 160,
  height = 160,
}: PhotoStickerProps) {
  const prefersReduced = useReducedMotion();
  const [errored, setErrored] = useState(false);

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={prefersReduced ? false : { scale: 0.7, opacity: 0, rotate }}
      animate={{
        scale: 1,
        opacity: 1,
        y: prefersReduced ? 0 : [0, -6, 0],
        rotate,
      }}
      transition={{
        scale: { type: "spring", stiffness: 240, damping: 18 },
        y: { duration: 4.5, repeat: prefersReduced ? 0 : Infinity, ease: "easeInOut" },
      }}
      whileHover={{ scale: 1.05, rotate: rotate + 3 }}
      className={`cursor-grab active:cursor-grabbing select-none ${className}`}
    >
      <TiltedCard maxTilt={8}>
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-2 -z-10 rounded-3xl"
            style={{ backgroundColor: blobColor, transform: "rotate(-4deg)" }}
          />
          <div className="overflow-hidden rounded-2xl border-[3px] border-[#111015] bg-white shadow-[6px_6px_0_#111015]">
            {errored ? (
              <div
                style={{ width, height }}
                className="flex flex-col items-center justify-center bg-[#FFF6E5] text-[#111015]/60 p-3 text-center"
              >
                <Camera className="h-7 w-7 mb-1" />
                <span className="text-[10px] font-bold">{caption ?? alt}</span>
              </div>
            ) : (
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                onError={() => setErrored(true)}
                className="object-cover"
                style={{ width, height }}
              />
            )}
            {caption && (
              <div className="border-t-2 border-[#111015] bg-white px-2.5 py-1 text-center font-body text-[10px] font-extrabold uppercase tracking-wider text-[#111015]">
                {caption}
              </div>
            )}
          </div>
        </div>
      </TiltedCard>
    </motion.div>
  );
}
