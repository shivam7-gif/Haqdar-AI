"use client";

import { motion, useReducedMotion } from "framer-motion";

export type StickerShape =
  | "starburst"
  | "pill"
  | "blob"
  | "scallop"
  | "circle"
  | "triangle";

export type StickerColor = "pink" | "lime" | "orange" | "white" | "cyan";

interface StickerProps {
  shape: StickerShape;
  color: StickerColor;
  rotate?: number;
  className?: string;
  floatDelay?: number;
  floatDuration?: number;
  children?: React.ReactNode;
}

const COLOR_HEX: Record<StickerColor, string> = {
  pink: "#FF7AC6",
  lime: "#BEFF00",
  orange: "#FF5A36",
  white: "#FFFFFF",
  cyan: "#7DE3FF",
};

const TEXT_CLASS: Record<StickerColor, string> = {
  pink: "text-brand-navy",
  lime: "text-brand-navy",
  orange: "text-white",
  white: "text-brand-navy",
  cyan: "text-brand-navy",
};

function renderShapeSvg(shape: StickerShape, fill: string) {
  switch (shape) {
    case "starburst":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-md">
          <polygon
            fill={fill}
            points="60,2 71,22 92,10 89,33 112,33 98,52 117,67 94,74 103,96 80,91 75,114 60,96 45,114 40,91 17,96 26,74 3,67 22,52 8,33 31,33 28,10 49,22"
          />
        </svg>
      );
    case "scallop":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-md">
          <path
            fill={fill}
            d="M60,5 C68,5 73,13 80,15 C87,17 95,12 101,18 C107,24 102,32 105,39 C108,46 116,51 116,60 C116,69 108,74 105,81 C102,88 107,96 101,102 C95,108 87,103 80,105 C73,107 68,115 60,115 C52,115 47,107 40,105 C33,103 25,108 19,102 C13,96 18,88 15,81 C12,74 4,69 4,60 C4,51 12,46 15,39 C18,32 13,24 19,18 C25,12 33,17 40,15 C47,13 52,5 60,5 Z"
          />
        </svg>
      );
    case "blob":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-md">
          <path
            fill={fill}
            d="M62,7 C91,6 113,28 114,57 C115,88 92,112 60,113 C29,114 7,90 7,58 C7,26 32,8 62,7 Z"
          />
        </svg>
      );
    case "circle":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-md">
          <circle cx="60" cy="60" r="56" fill={fill} />
        </svg>
      );
    case "triangle":
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md">
          <polygon
            fill={fill}
            stroke="#1A1550"
            strokeWidth="5"
            points="12,10 88,42 36,88"
          />
        </svg>
      );
    case "pill":
    default:
      return null;
  }
}

export function Sticker({
  shape,
  color,
  rotate = 0,
  className = "",
  floatDelay = 0,
  floatDuration = 4.2,
  children,
}: StickerProps) {
  const prefersReduced = useReducedMotion();
  const fill = COLOR_HEX[color];
  const textClass = TEXT_CLASS[color];

  if (shape === "pill") {
    return (
      <motion.div
        drag
        dragMomentum={false}
        initial={{ scale: 0.6, opacity: 0, rotate }}
        animate={{
          scale: 1,
          opacity: 1,
          y: prefersReduced ? 0 : [0, -8, 0],
          rotate: prefersReduced ? rotate : [rotate - 2, rotate + 2, rotate - 2],
        }}
        transition={{
          scale: { type: "spring", stiffness: 260, damping: 16, delay: floatDelay * 0.15 },
          opacity: { duration: 0.25 },
          y: {
            duration: floatDuration,
            repeat: prefersReduced ? 0 : Infinity,
            ease: "easeInOut",
            delay: floatDelay,
          },
          rotate: {
            duration: floatDuration * 1.15,
            repeat: prefersReduced ? 0 : Infinity,
            ease: "easeInOut",
            delay: floatDelay,
          },
        }}
        whileHover={{ scale: 1.08, rotate: rotate + 5 }}
        className={`cursor-grab active:cursor-grabbing select-none rounded-full px-5 py-2.5 font-body text-sm font-extrabold shadow-lg ${textClass} ${className}`}
        style={{ backgroundColor: fill }}
      >
        {children}
      </motion.div>
    );
  }

  const posClass =
    className.includes("absolute") || className.includes("fixed")
      ? ""
      : "relative";

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ scale: 0.5, opacity: 0, rotate }}
      animate={{
        scale: 1,
        opacity: 1,
        y: prefersReduced ? 0 : [0, -8, 0],
        rotate: prefersReduced ? rotate : [rotate - 3, rotate + 3, rotate - 3],
      }}
      transition={{
        scale: { type: "spring", stiffness: 260, damping: 16, delay: floatDelay * 0.15 },
        opacity: { duration: 0.25 },
        y: {
          duration: floatDuration,
          repeat: prefersReduced ? 0 : Infinity,
          ease: "easeInOut",
          delay: floatDelay,
        },
        rotate: {
          duration: floatDuration * 1.2,
          repeat: prefersReduced ? 0 : Infinity,
          ease: "easeInOut",
          delay: floatDelay,
        },
      }}
      whileHover={{ scale: 1.08, rotate: rotate + 6 }}
      className={`cursor-grab active:cursor-grabbing select-none ${posClass} flex items-center justify-center ${textClass} ${className}`}
    >
      <div className="absolute inset-0">{renderShapeSvg(shape, fill)}</div>
      <div className="relative z-10 px-3 text-center font-body font-extrabold leading-tight">
        {children}
      </div>
    </motion.div>
  );
}
