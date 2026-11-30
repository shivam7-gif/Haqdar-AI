"use client";

import Link from "next/link";
import { ReactNode } from "react";

interface SidebarNavItemProps {
  href?: string;
  onClick?: () => void;
  icon: ReactNode;
  label: string;
  active?: boolean;
  collapsed?: boolean;
  badge?: number;
}

export function SidebarNavItem({
  href,
  onClick,
  icon,
  label,
  active = false,
  collapsed = false,
  badge,
}: SidebarNavItemProps) {
  const baseClass = `flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-xs font-extrabold transition focus:outline-none focus:ring-2 focus:ring-brand-lime ${
    active
      ? "bg-brand-lime text-brand-navy shadow-[2px_2px_0_#0B0B0F]"
      : "text-brand-offwhite/90 hover:bg-white/10 hover:text-brand-lime"
  } ${collapsed ? "justify-center px-2" : ""}`;

  const inner = (
    <>
      <span className="shrink-0">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
      {!collapsed && badge !== undefined && badge > 0 && (
        <span
          className={`ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-black ${
            active
              ? "bg-brand-navy text-brand-lime"
              : "bg-brand-lime text-brand-navy"
          }`}
        >
          {badge}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        title={collapsed ? label : undefined}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        className={baseClass}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-label={label}
      className={baseClass}
    >
      {inner}
    </button>
  );
}
