"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Compass,
  MoreHorizontal,
  Radar,
  Trash2,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { RecentScans } from "@/components/app/RecentScans";
import { SidebarNavItem } from "@/components/app/SidebarNavItem";
import { appNav, routes } from "@/lib/routes";
import { useHaqDaarStore } from "@/lib/store";

interface SidebarProps {
  expanded: boolean;
  onToggleExpand: () => void;
}

function getNavIcon(href: string) {
  if (href === routes.claims) {
    return <CheckSquare className="h-[18px] w-[18px]" strokeWidth={1.75} />;
  }
  if (href === routes.explore()) {
    return <Compass className="h-[18px] w-[18px]" strokeWidth={1.75} />;
  }
  if (href === routes.profile) {
    return <User className="h-[18px] w-[18px]" strokeWidth={1.75} />;
  }
  if (href === routes.howItWorks) {
    return <BookOpen className="h-[18px] w-[18px]" strokeWidth={1.75} />;
  }
  return <Radar className="h-[18px] w-[18px]" strokeWidth={1.75} />;
}

export function Sidebar({ expanded, onToggleExpand }: SidebarProps) {
  const pathname = usePathname() || "/app";
  const {
    profile,
    claims,
    userName,
    language,
    setLanguage,
    muted,
    setMuted,
    deleteAllData,
    addToast,
  } = useHaqDaarStore();

  const [moreOpen, setMoreOpen] = useState(false);
  const collapsed = !expanded;

  const isNavActive = (href: string) => {
    if (href === routes.explore() && pathname.startsWith("/benefit")) return true;
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  };

  return (
    <aside
      aria-label="Workspace Sidebar"
      className={`relative hidden md:flex flex-col h-full border-r-2 border-[#111015] bg-[#111015] text-[#FFF6E5] transition-all duration-200 ${collapsed ? "w-[72px] p-2.5" : "w-[220px] p-3.5"
        }`}
    >
      {/* Logo + Collapse Toggle */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
        <Link
          href={routes.home}
          className="flex items-center gap-1.5 font-display text-xl tracking-wide text-white"
        >
          <span className="text-[#BEFF00] text-2xl leading-none">✱</span>
          {!collapsed && <span>HAQDAAR</span>}
        </Link>
        <button
          type="button"
          onClick={onToggleExpand}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#BEFF00] hover:text-[#111015] focus:outline-none focus:ring-2 focus:ring-[#BEFF00]"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Plain user label */}
      {!collapsed && (
        <div className="mt-3 px-2 text-xs font-bold text-[#FFF6E5]/80">
          {profile?.city ? `${userName || "Guest"} • ${profile.city}` : "Guest"}
        </div>
      )}

      {/* Core Nav Links from lib/routes.ts */}
      <nav className="mt-4 space-y-1.5" aria-label="Sidebar Links">
        {appNav.map((item) => (
          <SidebarNavItem
            key={item.href}
            href={item.href}
            icon={getNavIcon(item.href)}
            label={item.label}
            active={isNavActive(item.href)}
            badge={
              item.href === routes.claims && claims.length > 0
                ? claims.length
                : undefined
            }
            collapsed={collapsed}
          />
        ))}
      </nav>

      {/* Bottom: Single "More" Popover */}
      <div className="mt-auto pt-3 border-t border-white/15">
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          aria-label="More options"
          aria-expanded={moreOpen}
          className={`flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-xs font-bold text-[#FFF6E5]/90 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#BEFF00] ${collapsed ? "justify-center px-2" : ""
            }`}
        >
          <MoreHorizontal className="h-[18px] w-[18px]" strokeWidth={1.75} />
          {!collapsed && <span>More</span>}
        </button>

        {moreOpen && (
          <div className="absolute bottom-14 left-3 z-50 w-64 rounded-2xl border-[3px] border-[#111015] bg-white p-4 text-[#111015] shadow-[6px_6px_0_#111015] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setLanguage(language === "hinglish" ? "english" : "hinglish")
                }
                className="flex-1 rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] py-1.5 text-xs font-bold"
              >
                {language === "hinglish" ? "Hinglish" : "English"}
              </button>
              <button
                type="button"
                onClick={() => setMuted(!muted)}
                aria-label={muted ? "Unmute" : "Mute"}
                className="flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5]"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Volume2 className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>

            <div className="border-t border-[#111015]/15 pt-2 text-[#111015]">
              <RecentScans onRestored={() => setMoreOpen(false)} />
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[#111015]/15 pt-2 text-xs font-bold">
              <Link
                href={routes.home}
                onClick={() => setMoreOpen(false)}
                className="hover:underline"
              >
                Home
              </Link>
              <span>•</span>
              <Link
                href={routes.about}
                onClick={() => setMoreOpen(false)}
                className="hover:underline"
              >
                About
              </Link>
              <span>•</span>
              <Link
                href={routes.demo}
                onClick={() => setMoreOpen(false)}
                className="hover:underline"
              >
                Demo mode
              </Link>
            </div>

            <button
              type="button"
              onClick={() => {
                deleteAllData();
                setMoreOpen(false);
                addToast("All browser data deleted", "info");
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] py-1.5 text-xs font-bold text-[#111015] hover:bg-[#FF7AC6]"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              Delete my data
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
