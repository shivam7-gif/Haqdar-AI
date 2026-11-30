import { COPY } from "@/lib/i18n";

export type PersonaParam = "shopkeeper" | "employee";

export const routes = {
  home: "/",
  app: (opts?: { autolisten?: boolean; persona?: PersonaParam }) => {
    const params = new URLSearchParams();
    if (opts?.autolisten) params.set("autolisten", "1");
    if (opts?.persona) params.set("persona", opts.persona);
    const qs = params.toString();
    return qs ? `/app?${qs}` : "/app";
  },
  claims: "/claims",
  explore: (opts?: { tag?: string }) => {
    if (opts?.tag) {
      return `/explore?tag=${encodeURIComponent(opts.tag)}`;
    }
    return "/explore";
  },
  benefit: (id: string) => `/benefit/${encodeURIComponent(id)}`,
  profile: "/profile",
  howItWorks: "/how-it-works",
  about: "/about",
  demo: "/demo",
} as const;

export interface NavItemConfig {
  id: "home" | "radar" | "claims" | "explore" | "profile" | "howItWorks" | "about" | "demo";
  href: string;
  label: string;
}

export const publicNav: NavItemConfig[] = [
  { id: "howItWorks", href: routes.howItWorks, label: COPY.hinglish.nav.howItWorks },
  { id: "explore", href: routes.explore(), label: COPY.hinglish.nav.explore },
  { id: "demo", href: routes.demo, label: COPY.hinglish.nav.demo },
  { id: "about", href: routes.about, label: COPY.hinglish.nav.about },
];

export const appNav: NavItemConfig[] = [
  { id: "radar", href: routes.app(), label: COPY.hinglish.nav.radar },
  { id: "claims", href: routes.claims, label: COPY.hinglish.nav.claims },
  { id: "explore", href: routes.explore(), label: COPY.hinglish.nav.explore },
  { id: "profile", href: routes.profile, label: COPY.hinglish.nav.profile },
  { id: "howItWorks", href: routes.howItWorks, label: "How it works" },
];

export const footerNav: NavItemConfig[] = [
  { id: "explore", href: routes.explore(), label: COPY.hinglish.nav.explore },
  { id: "howItWorks", href: routes.howItWorks, label: "How it works" },
  { id: "about", href: routes.about, label: COPY.hinglish.nav.about },
  { id: "demo", href: routes.demo, label: COPY.hinglish.nav.demo },
];

export const PRODUCT_PREFIXES = ["/app", "/claims", "/profile", "/benefit"] as const;

export function isProductRoute(pathname: string): boolean {
  return PRODUCT_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}
