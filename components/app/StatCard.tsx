"use client";

import { ReactNode } from "react";
import { Counter } from "@/components/Counter";

interface StatCardProps {
  value: number;
  label: string;
  icon: ReactNode;
  bgClass: string;
}

export function StatCard({ value, label, icon, bgClass }: StatCardProps) {
  return (
    <div
      className={`rounded-2xl border-[3px] border-brand-navy p-3.5 text-brand-navy shadow-[4px_4px_0_#1A1550] ${bgClass}`}
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-3xl leading-none">
          <Counter target={value} prefix="" />
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-brand-navy bg-white text-brand-navy">
          {icon}
        </span>
      </div>
      <div className="mt-1 text-xs font-extrabold uppercase tracking-wide">
        {label}
      </div>
    </div>
  );
}
