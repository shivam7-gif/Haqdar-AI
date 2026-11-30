"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CheckSquare,
  Compass,
  Home,
  Menu,
  Mic,
  User,
  X,
} from "lucide-react";
import { useHaqDaarStore } from "@/lib/store";

const NAV_LINKS = [
  { href: "/app", label: "Radar" },
  { href: "/explore", label: "Explore" },
  { href: "/claims", label: "Claims" },
  { href: "/how-it-works", label: "Kaise Kaam" },
  { href: "/demo", label: "Demo" },
  { href: "/about", label: "About" },
];

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/app", label: "Talk", icon: Mic },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/claims", label: "Claims", icon: CheckSquare },
  { href: "/profile", label: "Profile", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, claims } = useHaqDaarStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Landing page renders FloatingNav; /app renders AppShell with Sidebar
  if (pathname === "/" || pathname.startsWith("/app")) return null;

  return (
    <>
      <header className="sticky top-0 z-40 flex justify-center px-4 pt-4 pb-2">
        <nav
          aria-label="Primary Navigation"
          className="flex w-full max-w-4xl items-center justify-between gap-3 rounded-full border-2 border-white/20 bg-brand-navy/95 px-4 py-2 shadow-[0_8px_24px_rgba(26,21,80,0.45)] backdrop-blur-md"
        >
          <Link
            href="/"
            className="flex items-center gap-1.5 pl-1 font-display text-xl tracking-wide text-white"
          >
            <span className="text-brand-lime text-2xl leading-none" aria-hidden="true">
              ✱
            </span>
            <span>HAQDAAR</span>
          </Link>

          <div className="hidden md:flex items-center gap-4 font-body text-sm font-semibold text-brand-offwhite/90">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition-colors ${
                    active ? "text-brand-lime" : "hover:text-brand-lime"
                  }`}
                >
                  {item.label}
                  {item.href === "/claims" && claims.length > 0 && (
                    <span className="ml-1 rounded-full bg-brand-lime px-1.5 py-0.5 text-[10px] font-extrabold text-brand-navy">
                      {claims.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setLanguage(language === "hinglish" ? "english" : "hinglish")
              }
              className="hidden sm:inline-flex rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20"
            >
              {language === "hinglish" ? "Hinglish" : "English"}
            </button>

            <Link
              href="/profile"
              aria-label="Profile"
              className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 ${
                pathname === "/profile"
                  ? "bg-brand-lime text-brand-navy"
                  : "text-white hover:bg-white/10"
              }`}
            >
              <User className="h-4 w-4" />
            </Link>

            <Link
              href="/app?autolisten=1"
              className="rounded-full bg-white px-3.5 py-1.5 font-body text-xs sm:text-sm font-bold text-brand-navy transition hover:bg-brand-lime"
            >
              Bol ke dekho
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="absolute top-16 left-4 right-4 z-50 rounded-3xl border-2 border-brand-navy bg-brand-navy p-5 shadow-[6px_6px_0_#BEFF00] md:hidden">
            <div className="flex flex-col gap-2 font-body text-base font-bold text-white">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 hover:bg-white/10 hover:text-brand-lime"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t-[3px] border-brand-navy bg-brand-navy md:hidden"
      >
        <div className="grid grid-cols-5">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/"
                ? pathname === "/"
                : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-2 text-[11px] font-bold transition ${
                  active ? "text-brand-lime" : "text-brand-offwhite/75"
                }`}
              >
                <Icon className="h-5 w-5 mb-0.5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
