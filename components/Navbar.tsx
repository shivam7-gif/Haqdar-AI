"use client";

import { usePathname } from "next/navigation";
import { FloatingNav } from "@/components/landing/FloatingNav";
import { isProductRoute, routes } from "@/lib/routes";

export function Navbar() {
  const pathname = usePathname() || "/";

  // Landing page renders FloatingNav inside Hero; product routes render AppShell with Sidebar
  if (pathname === routes.home || isProductRoute(pathname)) return null;

  return <FloatingNav />;
}
