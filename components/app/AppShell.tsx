"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckSquare, Compass, Radar, User } from "lucide-react";
import { Sidebar } from "@/components/app/Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  // Default collapsed 72px icon rail on desktop
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#FFF6E5] text-[#111015]">
      <Sidebar
        expanded={expanded}
        onToggleExpand={() => setExpanded((v) => !v)}
      />

      <div className="flex-1 min-w-0 h-full overflow-hidden pb-14 md:pb-0">
        {children}
      </div>

      {/* Mobile 4-item Bottom Tab Bar (<768px) */}
      <nav
        aria-label="Mobile App Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#111015] bg-[#111015] md:hidden"
      >
        <div className="grid grid-cols-4">
          <Link
            href="/app"
            className="flex flex-col items-center justify-center py-2 text-[11px] font-bold text-[#BEFF00]"
          >
            <Radar className="h-[18px] w-[18px] mb-0.5" strokeWidth={1.75} />
            Radar
          </Link>
          <Link
            href="/claims"
            className="flex flex-col items-center justify-center py-2 text-[11px] font-bold text-[#FFF6E5]/80"
          >
            <CheckSquare
              className="h-[18px] w-[18px] mb-0.5"
              strokeWidth={1.75}
            />
            Claims
          </Link>
          <Link
            href="/explore"
            className="flex flex-col items-center justify-center py-2 text-[11px] font-bold text-[#FFF6E5]/80"
          >
            <Compass className="h-[18px] w-[18px] mb-0.5" strokeWidth={1.75} />
            Explore
          </Link>
          <Link
            href="/profile"
            className="flex flex-col items-center justify-center py-2 text-[11px] font-bold text-[#FFF6E5]/80"
          >
            <User className="h-[18px] w-[18px] mb-0.5" strokeWidth={1.75} />
            Profile
          </Link>
        </div>
      </nav>
    </div>
  );
}
