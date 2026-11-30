"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface PillButtonProps {
  href?: string;
  onClick?: () => void;
  variant?: "lime" | "white";
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  showIcon?: boolean;
}

export function PillButton({
  href,
  onClick,
  variant = "lime",
  children,
  className = "",
  ariaLabel,
  showIcon = true,
}: PillButtonProps) {
  const base =
    "group inline-flex items-center justify-center gap-3 rounded-full font-body text-sm sm:text-base font-extrabold transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 border-[3px] border-[#111015] shadow-[4px_4px_0_#111015]";
  const styles =
    variant === "lime"
      ? "bg-[#BEFF00] text-[#111015] px-5 py-2.5 sm:px-7 sm:py-3.5"
      : "bg-white text-[#111015] px-5 py-2.5 sm:px-7 sm:py-3.5";

  const content = (
    <>
      <span>{children}</span>
      {showIcon && (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111015] text-white transition-transform duration-200 group-hover:rotate-45">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        className={`${base} ${styles} ${className}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`${base} ${styles} ${className}`}
    >
      {content}
    </button>
  );
}
