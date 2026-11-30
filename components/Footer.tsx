"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { footerNav, isProductRoute, routes } from "@/lib/routes";

export function Footer() {
  const pathname = usePathname() || "/";
  if (pathname === routes.home || isProductRoute(pathname)) return null;

  return (
    <footer className="mt-12 border-t-[3px] border-[#111015] bg-[#111015] px-6 pb-20 pt-8 text-[#FFF6E5] md:pb-8">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 sm:flex-row">
        <Link
          href={routes.home}
          className="flex items-center gap-1.5 font-display text-2xl tracking-wide text-white"
        >
          <span className="text-[#BEFF00]" aria-hidden="true">
            ✱
          </span>
          <span>HAQDAAR</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-5 font-body text-xs sm:text-sm font-semibold">
          {footerNav.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[#BEFF00]">
              {item.label}
            </Link>
          ))}
        </div>

        <p className="text-center sm:text-right font-body text-xs text-[#FFF6E5]/85">
          Indicative eligibility hai. Official portal pe confirm karein.
        </p>
      </div>
    </footer>
  );
}
