import benefitsData from "@/data/benefits.json";
import {
  Benefit,
  BenefitRule,
  MatchedBenefit,
  MatchSummary,
  Profile,
} from "@/lib/types";

const benefits = benefitsData as Benefit[];

function getFieldValue(profile: Profile, field: string): unknown {
  if (field === "kids_max_age") {
    if (!profile.kids || profile.kids.length === 0) return null;
    const ages = profile.kids
      .map((k) => k.age)
      .filter((a): a is number => typeof a === "number");
    if (ages.length === 0) return null;
    return Math.min(...ages);
  }
  return (profile as Record<string, unknown>)[field];
}

function isMissing(val: unknown): boolean {
  return val === null || val === undefined;
}

function evaluateRule(
  profile: Profile,
  rule: BenefitRule
): { outcome: "pass" | "fail" | "unknown"; reason: string } {
  const actual = getFieldValue(profile, rule.field);

  // Special handling for `exists` on arrays (like `kids`)
  if (rule.op === "exists") {
    if (Array.isArray(actual)) {
      return actual.length > 0
        ? { outcome: "pass", reason: `${rule.field} present (${actual.length})` }
        : { outcome: "fail", reason: `${rule.field} empty` };
    }
    if (isMissing(actual) || actual === "") {
      return { outcome: "unknown", reason: `${rule.field} not known yet` };
    }
    return { outcome: "pass", reason: `${rule.field}: ${String(actual)}` };
  }

  if (isMissing(actual)) {
    return { outcome: "unknown", reason: `${rule.field} not known yet` };
  }

  switch (rule.op) {
    case "eq":
      return actual === rule.value
        ? { outcome: "pass", reason: `${rule.field} = ${String(actual)}` }
        : { outcome: "fail", reason: `${rule.field} != ${String(rule.value)}` };

    case "neq":
      return actual !== rule.value
        ? { outcome: "pass", reason: `${rule.field} != ${String(rule.value)}` }
        : { outcome: "fail", reason: `${rule.field} == ${String(rule.value)}` };

    case "in": {
      const list = Array.isArray(rule.value) ? rule.value : [rule.value];
      return list.includes(actual as string)
        ? { outcome: "pass", reason: `${rule.field}: ${String(actual)}` }
        : { outcome: "fail", reason: `${rule.field} not in allowed list` };
    }

    case "contains": {
      const text = String(actual).toLowerCase();
      const keywords = Array.isArray(rule.value)
        ? rule.value.map((v) => String(v).toLowerCase())
        : [String(rule.value ?? "").toLowerCase()];
      const hit = keywords.find((kw) => kw && text.includes(kw));
      return hit
        ? { outcome: "pass", reason: `${rule.field} matches "${hit}"` }
        : { outcome: "fail", reason: `${rule.field} doesn't match trade keywords` };
    }

    case "lte": {
      if (typeof actual !== "number" || typeof rule.value !== "number") {
        return { outcome: "unknown", reason: `${rule.field} non-numeric` };
      }
      return actual <= rule.value
        ? { outcome: "pass", reason: `${rule.field} (${actual}) <= ${rule.value}` }
        : { outcome: "fail", reason: `${rule.field} (${actual}) > ${rule.value}` };
    }

    case "gte": {
      if (typeof actual !== "number" || typeof rule.value !== "number") {
        return { outcome: "unknown", reason: `${rule.field} non-numeric` };
      }
      return actual >= rule.value
        ? { outcome: "pass", reason: `${rule.field} (${actual}) >= ${rule.value}` }
        : { outcome: "fail", reason: `${rule.field} (${actual}) < ${rule.value}` };
    }

    case "gt": {
      if (typeof actual !== "number" || typeof rule.value !== "number") {
        return { outcome: "unknown", reason: `${rule.field} non-numeric` };
      }
      return actual > rule.value
        ? { outcome: "pass", reason: `${rule.field} (${actual}) > ${rule.value}` }
        : { outcome: "fail", reason: `${rule.field} (${actual}) <= ${rule.value}` };
    }

    case "lt": {
      if (typeof actual !== "number" || typeof rule.value !== "number") {
        return { outcome: "unknown", reason: `${rule.field} non-numeric` };
      }
      return actual < rule.value
        ? { outcome: "pass", reason: `${rule.field} (${actual}) < ${rule.value}` }
        : { outcome: "fail", reason: `${rule.field} (${actual}) >= ${rule.value}` };
    }

    default:
      return { outcome: "unknown", reason: `Unsupported operator ${rule.op}` };
  }
}

export function matchBenefits(profile: Profile): MatchSummary {
  const matched: MatchedBenefit[] = [];
  const maybe: MatchedBenefit[] = [];
  const unmatched_ids: string[] = [];

  for (const benefit of benefits) {
    let hasFail = false;
    let hasUnknown = false;
    const match_reasons: string[] = [];
    const unknown_fields: string[] = [];

    for (const rule of benefit.rules) {
      const res = evaluateRule(profile, rule);
      if (res.outcome === "fail") {
        hasFail = true;
        break;
      } else if (res.outcome === "unknown") {
        hasUnknown = true;
        unknown_fields.push(rule.field);
      } else {
        match_reasons.push(res.reason);
      }
    }

    if (hasFail) {
      unmatched_ids.push(benefit.id);
    } else if (hasUnknown) {
      maybe.push({
        ...benefit,
        status: "maybe",
        match_reasons,
        unknown_fields,
        display_number: 0,
      });
    } else {
      matched.push({
        ...benefit,
        status: "matched",
        match_reasons,
        unknown_fields: [],
        display_number: 0,
      });
    }
  }

  // Assign sequential display numbers across matched first, then maybe
  let counter = 1;
  for (const item of matched) {
    item.display_number = counter++;
  }
  for (const item of maybe) {
    item.display_number = counter++;
  }

  const total_matched_inr = matched.reduce((sum, b) => sum + b.est_value_inr, 0);
  const total_maybe_inr = maybe.reduce((sum, b) => sum + b.est_value_inr, 0);

  return {
    matched,
    maybe,
    unmatched_ids,
    total_matched_inr,
    total_maybe_inr,
  };
}
