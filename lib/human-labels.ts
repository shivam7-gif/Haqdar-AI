import { Benefit, Profile } from "@/lib/types";

const FIELD_REASON_MAP: Record<string, (val: unknown, profile?: Profile | null) => string> = {
  employer_type: (val) => {
    if (val === "self_employed") return "Aap self-employed hain";
    if (val === "private") return "Aap private job karte hain";
    if (val === "govt") return "Aap sarkari naukri mein hain";
    if (val === "unemployed") return "Aap abhi job dhoondh rahe hain";
    return "Aapke kaam ke hisaab se";
  },
  has_pf: (val) => (val === true ? "Aapke paas active PF hai" : "PF status ke hisaab se"),
  has_esic: (val) => (val === true ? "Aap ESIC ke tahat covered hain" : "ESIC check karein"),
  bank: (val) => `Aapka ${String(val)} bank account hai`,
  card_type: (val) => `Aapke paas ${String(val)} card hai`,
  marital_status: (val) =>
    val === "married" ? "Aapki shaadi ho chuki hai" : `Marital status: ${String(val)}`,
  owns_home: (val) =>
    val === true ? "Aapke paas apna ghar hai" : "Ghar ki jankari ke hisaab se",
  approx_monthly_income: (val) =>
    `Aapki monthly kamai lagbhag ₹${Number(val).toLocaleString("en-IN")} hai`,
  age: (val) => `Aapki umar ${String(val)} saal hai`,
  occupation: (val) => `Aapka kaam (${String(val)}) is scheme mein aata hai`,
  kids: (_val, profile) => {
    const first = profile?.kids?.[0];
    if (first?.class) return `Aapke parivaar mein ${first.class} class ka bachcha hai`;
    return "Aapke parivaar mein bachche hain";
  },
  kids_max_age: (_val, profile) => {
    const first = profile?.kids?.[0];
    if (first?.age !== null && first?.age !== undefined) {
      return `Bachche ki umar ${first.age} saal hai`;
    }
    return "Bachche ki umar confirm karein";
  },
};

export function humanizeMatchReason(
  benefit: Benefit,
  profile: Profile | null | undefined,
  isMaybe: boolean,
  unknownFields: string[]
): string {
  if (isMaybe && unknownFields.length > 0) {
    const missing = unknownFields
      .map((f) => {
        if (f === "approx_monthly_income") return "monthly kamai";
        if (f === "owns_home") return "apna ghar";
        if (f === "has_esic") return "ESIC";
        if (f === "has_pf") return "PF";
        if (f === "bank") return "bank account";
        if (f === "age") return "umar";
        if (f === "kids_max_age") return "bachche ki umar";
        return f.replace(/_/g, " ");
      })
      .join(", ");
    return `Check karein: ${missing} confirm karna hoga`;
  }

  const phrases: string[] = [];
  for (const rule of benefit.rules) {
    const rawVal =
      rule.field === "kids_max_age"
        ? profile?.kids?.[0]?.age
        : (profile as Record<string, unknown> | null)?.[rule.field];
    const fn = FIELD_REASON_MAP[rule.field];
    if (fn && rawVal !== null && rawVal !== undefined) {
      phrases.push(fn(rawVal, profile));
    }
  }

  return phrases.length > 0 ? phrases.slice(0, 2).join(" • ") : benefit.short_desc;
}

export function computeConfidence(
  benefit: Benefit,
  unknownFields: string[]
): "High" | "Medium" | "Low" {
  const total = benefit.rules.length || 1;
  const known = total - unknownFields.length;
  const ratio = known / total;
  if (ratio >= 1) return "High";
  if (ratio >= 0.5) return "Medium";
  return "Low";
}

export function getBenefitType(benefit: Benefit): "cash" | "cover" {
  if (benefit.type) return benefit.type;
  const id = benefit.id.toLowerCase();
  if (
    id.includes("ayushman") ||
    id.includes("jjby") ||
    id.includes("edli") ||
    id.includes("esic") ||
    id.includes("group-health") ||
    id.includes("bank-card")
  ) {
    return "cover";
  }
  return "cash";
}
