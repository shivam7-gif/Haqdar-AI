import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        "brand-indigo": "#5046FF",
        "brand-lime": "#BEFF00",
        "brand-offwhite": "#F4F2FF",
        "brand-navy": "#1A1550",
        "brand-pink": "#FF7AC6",
        "brand-orange": "#FF5A36",
        "brand-cyan": "#7DE3FF",
        "landing-cream": "#FFF6E5",
        "landing-ink": "#111015",
      },
      fontFamily: {
        display: [
          "Impact",
          "Haettenschweiler",
          "'Arial Narrow Bold'",
          "sans-serif",
        ],
        body: [
          "var(--font-body)",
          "'Noto Sans Devanagari'",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
