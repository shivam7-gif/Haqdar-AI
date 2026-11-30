"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { User } from "lucide-react";
import { routes } from "@/lib/routes";

const GALLERY_ITEMS = [
  { label: "Shopkeeper", img: "/images/landing/hero-shopkeeper.jpg", tag: "business" },
  { label: "Gig Worker", img: "/images/landing/who-gigworker.jpg", tag: "insurance" },
  { label: "Salaried Employee", img: "/images/landing/hero-employee.jpg", tag: "insurance" },
  { label: "Home-maker", img: "/images/landing/who-homemaker.jpg", tag: "business" },
  { label: "Student", img: "/images/landing/who-student-parent.jpg", tag: "education" },
  { label: "Farmer", img: "/images/landing/who-farmer.jpg", tag: "business" },
  { label: "Senior Citizen", img: "/images/landing/who-senior.jpg", tag: "insurance" },
  { label: "New Parents", img: "/images/landing/who-newparents.jpg", tag: "family" },
];

function GalleryThumb({ src, alt }: { src: string; alt: string }) {
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <div className="flex h-44 w-full items-center justify-center bg-[#FFF6E5] text-[#111015]/50">
        <User className="h-8 w-8" />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={300}
      height={240}
      onError={() => setErr(true)}
      className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
}

export function PhotoGallery() {
  return (
    <section className="w-full bg-[#FFF6E5] py-24 sm:py-32 text-[#111015]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 space-y-10">
        <div className="text-center">
          <h2 className="font-display uppercase tracking-tight leading-[0.95] text-[clamp(40px,7vw,108px)]">
            KISKE LIYE?
          </h2>
          <p className="mt-2 font-body text-sm sm:text-base font-bold text-[#111015]/75">
            Har Indian household ke liye — tap karke schemes dekhein (illustrative photos)
          </p>
        </div>

        {/* Mobile horizontal snap carousel / Desktop 4-col masonry-style grid */}
        <div className="flex gap-4 overflow-x-auto snap-x pb-4 md:grid md:grid-cols-4 md:overflow-visible">
          {GALLERY_ITEMS.map((item, i) => (
            <Link
              key={item.label}
              href={routes.explore({ tag: item.tag })}
              className={`group snap-start min-w-[220px] md:min-w-0 overflow-hidden rounded-2xl border-[3px] border-[#111015] bg-white shadow-[5px_5px_0_#111015] transition hover:-translate-y-1 ${
                i % 2 === 1 ? "md:translate-y-4" : ""
              }`}
            >
              <GalleryThumb src={item.img} alt={`${item.label} (illustrative)`} />
              <div className="border-t-2 border-[#111015] bg-white px-3.5 py-2.5 flex items-center justify-between">
                <span className="font-extrabold text-sm">{item.label}</span>
                <span className="text-xs font-bold text-[#111015]/60">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
