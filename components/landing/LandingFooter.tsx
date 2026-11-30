import Link from "next/link";
import { footerNav, routes } from "@/lib/routes";

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/15 bg-[#111015] pt-12 text-[#FFF6E5]">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-6 px-6 md:px-10 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-5 font-body text-sm font-bold">
          {footerNav.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[#BEFF00]">
              {item.label}
            </Link>
          ))}
        </div>

        <p className="text-center text-xs font-semibold text-[#FFF6E5]/80">
          Indicative eligibility hai. Official portal pe confirm karein • 16 schemes indexed.
        </p>

        <Link
          href={routes.about}
          className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold hover:bg-[#BEFF00] hover:text-[#111015]"
        >
          Built with Wispr Flow 🎙️
        </Link>
      </div>

      {/* Oversized HAQDAAR wordmark cropped at bottom edge */}
      <div
        aria-hidden="true"
        className="mt-8 select-none overflow-hidden text-center font-display uppercase leading-[0.72] tracking-tight text-[#BEFF00] text-[clamp(72px,20vw,260px)]"
      >
        HAQDAAR
      </div>
    </footer>
  );
}
