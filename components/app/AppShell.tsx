"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CheckSquare, Compass, Radar, User } from "lucide-react";
import { Sidebar } from "@/components/app/Sidebar";
import { routes } from "@/lib/routes";

export function AppShell({ children }: { children: React.ReactNode }) {
  // Default collapsed 72px icon rail on desktop
  const [expanded, setExpanded] = useState(false);
  const pathname = usePathname() || "/app";

  const tabs = [
    { href: routes.app(), label: "Radar", icon: Radar },
    { href: routes.claims, label: "Claims", icon: CheckSquare },
    { href: routes.explore(), label: "Explore", icon: Compass },
    { href: routes.profile, label: "Profile", icon: User },
  ];

  const isTabActive = (href: string) => {
    if (href === routes.explore() && pathname.startsWith("/benefit")) return true;
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#FFF6E5] text-[#111015]">
      <Sidebar
        expanded={expanded}
        onToggleExpand={() => setExpanded((v) => !v)}
      />

      <div className="flex-1 min-w-0 h-full overflow-y-auto pb-16 md:pb-0">
        {children}
      </div>

      {/* Mobile 4-item Bottom Tab Bar (<768px) */}
      <nav
        aria-label="Mobile App Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#111015] bg-[#111015] md:hidden"
      >
        <div className="grid grid-cols-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isTabActive(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-2 text-[11px] font-bold transition-colors ${
                  active ? "text-[#BEFF00]" : "text-[#FFF6E5]/80 hover:text-[#BEFF00]"
                }`}
              >
                <Icon className="h-[18px] w-[18px] mb-0.5" strokeWidth={1.75} />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
