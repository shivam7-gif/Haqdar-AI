import { z } from "zod";

export const KidSchema = z.object({
  age: z.number().nullable(),
  class: z.string().nullable(),
});

export const EmployerTypeSchema = z
  .enum(["private", "govt", "self_employed", "unemployed"])
  .nullable();

export const MaritalStatusSchema = z
  .enum(["single", "married", "widowed", "divorced"])
  .nullable();

export const ProfileSchema = z.object({
  city: z.string().nullable(),
  state: z.string().nullable(),
  occupation: z.string().nullable(),
  employer_type: EmployerTypeSchema,
  has_pf: z.boolean().nullable(),
  has_esic: z.boolean().nullable(),
  bank: z.string().nullable(),
  card_type: z.string().nullable(),
  marital_status: MaritalStatusSchema,
  kids: z.array(KidSchema),
  approx_monthly_income: z.number().nullable(),
  owns_home: z.boolean().nullable(),
  age: z.number().nullable(),
  missing_fields: z.array(z.string()),
});

export type Profile = z.infer<typeof ProfileSchema>;

export const EMPTY_PROFILE: Profile = {
  city: null,
  state: null,
  occupation: null,
  employer_type: null,
  has_pf: null,
  has_esic: null,
  bank: null,
  card_type: null,
  marital_status: null,
  kids: [],
  approx_monthly_income: null,
  owns_home: null,
  age: null,
  missing_fields: ["employer_type", "approx_monthly_income", "has_pf", "card_type"],
};

export type RuleOperator =
  | "eq"
  | "neq"
  | "in"
  | "contains"
  | "lte"
  | "gte"
  | "gt"
  | "lt"
  | "exists";

export interface BenefitRule {
  field: string;
  op: RuleOperator;
  value: string | number | boolean | string[] | null;
}

export interface Benefit {
  id: string;
  category: "govt" | "private";
  type?: "cash" | "cover";
  name: string;
  short_desc: string;
  est_value_inr: number;
  value_note: string;
  rules: BenefitRule[];
  documents: string[];
  claim_steps_hint: string[];
  source_url: string;
  last_verified: string | null;
  verify_flag: boolean;
}

export type MatchStatus = "matched" | "maybe" | "unmatched";

export interface MatchedBenefit extends Benefit {
  status: "matched" | "maybe";
  match_reasons: string[];
  unknown_fields: string[];
  display_number: number;
}

export interface MatchSummary {
  matched: MatchedBenefit[];
  maybe: MatchedBenefit[];
  unmatched_ids: string[];
  total_matched_inr: number;
  total_maybe_inr: number;
}

export const ClaimGuideSchema = z.object({
  steps: z.array(z.string()).min(1).max(5),
  documents_checklist: z.array(z.string()),
  whatsapp_text: z.string(),
  hr_email: z
    .object({
      subject: z.string(),
      body: z.string(),
    })
    .nullable(),
});

export type ClaimGuide = z.infer<typeof ClaimGuideSchema>;

export type AppState =
  | "idle"
  | "listening"
  | "thinking"
  | "followup"
  | "radar"
  | "claim";
