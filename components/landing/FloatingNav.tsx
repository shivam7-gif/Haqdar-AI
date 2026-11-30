"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { publicNav, routes } from "@/lib/routes";
import { useHaqDaarStore } from "@/lib/store";

function hasSavedProfile(profile: unknown): boolean {
  if (!profile || typeof profile !== "object") return false;
  return Object.values(profile as Record<string, unknown>).some((value) => {
    if (value === null || value === undefined || value === "") return false;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  });
}

export function FloatingNav() {
  const pathname = usePathname() || "/";
  const profile = useHaqDaarStore((s) => s.profile);
  const hasProfile = hasSavedProfile(profile);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const lastScrollY = useRef(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);
      if (y < 80) {
        setHidden(false);
      } else if (y > lastScrollY.current + 8) {
        setHidden(true);
      } else if (y < lastScrollY.current - 8) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile sheet on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Escape key & focus trap for mobile sheet
  useEffect(() => {
    if (!mobileOpen) return;
    const sheet = sheetRef.current;
    const focusables = sheet?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables?.[0];
    const last = focusables?.[focusables.length - 1];
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && focusables && focusables.length > 0) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === routes.explore() && pathname.startsWith("/benefit")) return true;
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  };

  const ctaHref = hasProfile ? routes.app() : routes.app({ autolisten: true });
  const ctaLabel = hasProfile ? "Wapas Radar pe" : "Bol ke dekho";

  return (
    <header
      className={`sticky top-0 z-40 flex justify-center px-4 pt-4 sm:pt-5 transition-transform duration-300 ${
        hidden && !mobileOpen ? "-translate-y-28" : "translate-y-0"
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className={`flex items-center justify-between gap-3 rounded-full border-2 border-[#111015] bg-[#111015]/95 shadow-[4px_4px_0_#BEFF00] backdrop-blur-md transition-all duration-200 ${
          scrolled ? "w-full max-w-xl px-4 py-1.5" : "w-full max-w-2xl px-5 py-2.5"
        }`}
      >
        <Link
          href={routes.home}
          aria-current={pathname === routes.home ? "page" : undefined}
          className="flex items-center gap-1.5 pl-1 font-display text-xl tracking-wide text-white"
        >
          <span className="text-[#BEFF00] text-2xl leading-none" aria-hidden="true">
            ✱
          </span>
          <span>HAQDAAR</span>
        </Link>

        <div className="hidden md:flex items-center gap-5 font-body text-sm font-semibold text-[#FFF6E5]/90">
          {publicNav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`transition-colors ${
                  active ? "text-[#BEFF00] underline decoration-2 underline-offset-4" : "hover:text-[#BEFF00]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={ctaHref}
            className="rounded-full bg-white px-4 py-1.5 font-body text-xs sm:text-sm font-extrabold text-[#111015] transition hover:bg-[#BEFF00]"
          >
            {ctaLabel}
          </Link>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#111015] p-6 text-white md:hidden"
        >
          <div className="flex items-center justify-between">
            <Link
              href={routes.home}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 font-display text-2xl tracking-wide text-white"
            >
              <span className="text-[#BEFF00] text-3xl leading-none" aria-hidden="true">
                ✱
              </span>
              <span>HAQDAAR</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                toggleBtnRef.current?.focus();
              }}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/30 text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col gap-3 font-display text-3xl tracking-wide">
            {publicNav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-2xl px-4 py-3 transition ${
                    active ? "bg-[#BEFF00] text-[#111015]" : "text-white hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <Link
            href={ctaHref}
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center rounded-full border-[3px] border-[#BEFF00] bg-[#BEFF00] px-6 py-4 font-body text-base font-extrabold text-[#111015]"
          >
            {ctaLabel} →
          </Link>
        </div>
      )}
    </header>
  );
}
