"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/how-it-works", label: "Kaise Kaam" },
  { href: "/explore", label: "Explore" },
  { href: "/demo", label: "Demo" },
  { href: "/about", label: "About" },
];

export function FloatingNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex justify-center px-4 pt-4 sm:pt-5">
      <nav
        aria-label="Primary Navigation"
        className={`flex items-center justify-between gap-3 rounded-full border-2 border-[#111015] bg-[#111015]/95 shadow-[4px_4px_0_#BEFF00] backdrop-blur-md transition-all duration-200 ${
          scrolled ? "w-full max-w-xl px-4 py-1.5" : "w-full max-w-2xl px-5 py-2.5"
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-1.5 pl-1 font-display text-xl tracking-wide text-white"
        >
          <span className="text-[#BEFF00] text-2xl leading-none" aria-hidden="true">
            ✱
          </span>
          <span>HAQDAAR</span>
        </Link>

        <div className="hidden md:flex items-center gap-5 font-body text-sm font-semibold text-[#FFF6E5]/90">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#BEFF00] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/app?autolisten=1"
            className="rounded-full bg-white px-4 py-1.5 font-body text-xs sm:text-sm font-extrabold text-[#111015] transition hover:bg-[#BEFF00]"
          >
            Bol ke dekho
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="absolute top-20 left-4 right-4 z-50 rounded-3xl border-[3px] border-[#111015] bg-[#111015] p-5 shadow-[6px_6px_0_#BEFF00] md:hidden">
          <div className="flex flex-col gap-3 font-body text-base font-bold text-white">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-white/10 hover:text-[#BEFF00]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
