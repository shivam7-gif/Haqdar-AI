import { ReactNode } from "react";

interface BrutalCardProps {
  children: ReactNode;
  className?: string;
  rotate?: string;
}

export function BrutalCard({
  children,
  className = "",
  rotate = "",
}: BrutalCardProps) {
  return (
    <div
      className={`rounded-3xl border-[3px] border-brand-navy bg-white p-6 text-brand-navy shadow-[6px_6px_0_#1A1550] transition-transform duration-200 hover:-translate-y-1 ${rotate} ${className}`}
    >
      {children}
    </div>
  );
}
