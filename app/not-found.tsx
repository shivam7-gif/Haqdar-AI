import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { routes } from "@/lib/routes";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-[75vh] w-full flex-col items-center justify-center bg-[#FFF6E5] px-6 py-24 text-center text-[#111015]">
      <div className="font-display text-8xl sm:text-9xl leading-none text-[#111015]">
        404
      </div>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl uppercase tracking-tight">
        Yeh Page Nahi Mila
      </h1>
      <p className="mt-2 max-w-md font-body text-base font-medium text-[#111015]/80">
        Lagta hai galat link khul gaya. Apna haq dhoondhne ke liye wapas
        jaayein.
      </p>
      <Link
        href={routes.home}
        className="group mt-8 inline-flex items-center gap-3 rounded-full border-[3px] border-[#111015] bg-[#BEFF00] px-6 py-3 font-body text-base font-extrabold text-[#111015] shadow-[4px_4px_0_#111015] transition hover:-translate-y-0.5"
      >
        <span>Home pe jao</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111015] text-white transition-transform group-hover:rotate-45">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>
    </main>
  );
}
