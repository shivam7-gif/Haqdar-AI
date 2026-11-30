"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/" || pathname.startsWith("/app")) return null;

  return (
    <footer className="mt-12 border-t-[3px] border-brand-navy bg-brand-navy px-4 pb-20 pt-8 text-brand-offwhite md:pb-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <Link
          href="/"
          className="flex items-center gap-1.5 font-display text-2xl tracking-wide text-white"
        >
          <span className="text-brand-lime">✱</span>
          <span>HAQDAAR</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-5 font-body text-xs sm:text-sm font-semibold">
          <Link href="/explore" className="hover:text-brand-lime">
            Explore
          </Link>
          <Link href="/how-it-works" className="hover:text-brand-lime">
            How it works
          </Link>
          <Link href="/about" className="hover:text-brand-lime">
            About
          </Link>
          <Link href="/demo" className="hover:text-brand-lime">
            Demo
          </Link>
        </div>

        <p className="text-center sm:text-right font-body text-xs text-brand-offwhite/85">
          Indicative eligibility hai. Official portal pe confirm karein.
        </p>
      </div>
    </footer>
  );
}
