import { ReactNode } from "react";

export function GridBackground({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-indigo-grid text-brand-offwhite ${className}`}>
      {children}
    </div>
  );
}
