import type { Metadata } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ToastHost } from "@/components/ToastHost";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-body",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://haqdar-ai-ib0y.onrender.com"
  ),
  title: {
    default: "HaqDaar: Aapka haq, aapki awaaz se",
    template: "%s | HaqDaar",
  },
  description:
    "Voice-first unclaimed government schemes & corporate perks radar for India.",
  openGraph: {
    title: "HaqDaar: Aapka haq, aapki awaaz se",
    description:
      "Bas bolo. Hum dhoondhenge aapka haq. Unclaimed sarkari yojana & private perks radar.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" translate="no">
      <body
        className={`${geistSans.variable} bg-indigo-grid font-body flex min-h-screen flex-col text-brand-offwhite antialiased selection:bg-brand-lime selection:text-brand-navy`}
      >
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <ToastHost />
      </body>
    </html>
  );
}
