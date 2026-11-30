import { z } from "zod";
import { isDemoMode } from "@/lib/config";
import {
  Benefit,
  ClaimGuide,
  ClaimGuideSchema,
  EMPTY_PROFILE,
  Profile,
  ProfileSchema,
} from "@/lib/types";

export type LlmProvider = "groq" | "gemini" | "anthropic";

export function isMockMode(): boolean {
  return isDemoMode();
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

class RateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RateLimitError";
  }
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGroqJson(
  systemPrompt: string,
  userPrompt: string,
  fastModel = false
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_GROQ_API_KEY");
  }

  const model = fastModel
    ? process.env.GROQ_LLM_FAST_MODEL || "openai/gpt-oss-20b"
    : process.env.GROQ_LLM_MODEL || "openai/gpt-oss-120b";

  const doFetch = () =>
    fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 800,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

  let res = await doFetch();

  // Handle Groq 429: wait up to 2 seconds once based on retry-after
  if (res.status === 429) {
    const retryAfter = parseFloat(res.headers.get("retry-after") || "1");
    const waitMs = Math.min(Math.max(retryAfter * 1000, 400), 2000);
    await sleep(waitMs);
    res = await doFetch();
    if (res.status === 429) {
      throw new RateLimitError("GROQ_RATE_LIMIT_429");
    }
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GROQ_HTTP_${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("GROQ_EMPTY_RESPONSE");
  }
  return text;
}

async function callGeminiJson(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_GEMINI_API_KEY");
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GEMINI_HTTP_${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("GEMINI_EMPTY_RESPONSE");
  }
  return text;
}

async function callAnthropicJson(_prompt: string): Promise<string> {
  void _prompt;
  // TODO: Implement Anthropic Messages API
  throw new Error("ANTHROPIC_STUBBED: Set LLM_PROVIDER=groq or gemini.");
}

const SYSTEM_JSON_PROMPT =
  "You are HaqDaar's structured extraction & guidance engine for Indian users. Output ONLY valid JSON. Unknown values must be null, never guessed. All Hinglish replies must be in Roman script (never Devanagari). Transcripts may arrive in Devanagari or Roman Hinglish; normalize city and bank names to standard Roman English (e.g. इंदौर -> Indore, गुरुग्राम -> Gurugram, एचडीएफसी -> HDFC).";

async function callProviderJson(
  prompt: string,
  fastModel = false
): Promise<string> {
  const provider = (process.env.LLM_PROVIDER || "groq") as LlmProvider;
  if (provider === "anthropic") {
    return callAnthropicJson(prompt);
  }
  if (provider === "gemini") {
    return callGeminiJson(`${SYSTEM_JSON_PROMPT}\n\n${prompt}`);
  }
  return callGroqJson(SYSTEM_JSON_PROMPT, prompt, fastModel);
}

export async function generateStructuredJson<T>(
  prompt: string,
  schema: z.ZodType<T>,
  fastModel = false
): Promise<T> {
  let lastError: unknown;
  let currentPrompt = prompt;

  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await callProviderJson(currentPrompt, fastModel);
    const cleaned = stripJsonFences(raw);
    try {
      const parsed = JSON.parse(cleaned);
      return schema.parse(parsed);
    } catch (err) {
      lastError = err;
      currentPrompt = `${prompt}\n\nIMPORTANT: Your previous output failed JSON/schema validation (${err instanceof Error ? err.message : "invalid JSON"
        }). Return ONLY valid JSON matching the exact schema, with no markdown or commentary.`;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("LLM_JSON_PARSE_FAILED");
}

// ============================================================================
// MOCK_MODE deterministic canned responses (works with zero API keys)
// ============================================================================

function parseMockIncome(text: string): number | null {
  const lower = text.toLowerCase();
  const kMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:k|hazaar|hazar)\b/);
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000);
  const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac)\b/);
  if (lakhMatch) return Math.round(parseFloat(lakhMatch[1]) * 100000);
  const numMatch = lower.match(/\b(\d{4,6})\b/);
  if (numMatch) return parseInt(numMatch[1], 10);
  if (lower.includes("pachis hazaar") || lower.includes("25 hazaar")) return 25000;
  if (lower.includes("bees hazaar") || lower.includes("20 hazaar")) return 20000;
  if (lower.includes("pandrah hazaar") || lower.includes("15 hazaar")) return 15000;
  if (lower.includes("pachaas hazaar") || lower.includes("50 hazaar")) return 50000;
  return null;
}

function computeMissingFields(profile: Profile): string[] {
  const important: Array<keyof Profile> = [
    "employer_type",
    "approx_monthly_income",
    "has_pf",
    "card_type",
  ];
  return important.filter((key) => profile[key] === null);
}

export function mockExtractProfile(
  transcript: string,
  existingProfile?: Profile | null
): Profile {
  const lower = transcript.toLowerCase();
  const base: Profile = existingProfile
    ? { ...existingProfile, kids: [...existingProfile.kids] }
    : { ...EMPTY_PROFILE, kids: [] };

  if (lower.includes("indore") || transcript.includes("इंदौर")) {
    base.city = "Indore";
    base.state = "Madhya Pradesh";
  } else if (
    lower.includes("gurugram") ||
    lower.includes("gurgaon") ||
    transcript.includes("गुरुग्राम")
  ) {
    base.city = "Gurugram";
    base.state = "Haryana";
  } else if (lower.includes("delhi") || transcript.includes("दिल्ली")) {
    base.city = "Delhi";
    base.state = "Delhi";
  } else if (lower.includes("mumbai") || transcript.includes("मुंबई")) {
    base.city = "Mumbai";
    base.state = "Maharashtra";
  } else if (lower.includes("bengaluru") || lower.includes("bangalore")) {
    base.city = "Bengaluru";
    base.state = "Karnataka";
  }

  if (
    lower.includes("mobile repair") ||
    lower.includes("shop") ||
    lower.includes("dukaan") ||
    transcript.includes("दुकान")
  ) {
    base.occupation = lower.includes("mobile repair")
      ? "Mobile repair shop owner"
      : "Shop owner";
    base.employer_type = "self_employed";
  } else if (
    lower.includes("private job") ||
    lower.includes("company") ||
    lower.includes("it ")
  ) {
    base.occupation = "Private sector employee";
    base.employer_type = "private";
  } else if (lower.includes("govt") || lower.includes("sarkari")) {
    base.occupation = "Government employee";
    base.employer_type = "govt";
  } else if (lower.includes("self employed") || lower.includes("freelance")) {
    base.employer_type = "self_employed";
  }

  if (/\bpf\b|epf|pf kat/.test(lower)) {
    base.has_pf = !/(nahi|no|not)\s+(?:pf|kat)/.test(lower);
  }
  if (/\besic\b/.test(lower)) {
    base.has_esic = !/(nahi|no|not)\s+esic/.test(lower);
  }

  if (lower.includes("hdfc")) base.bank = "HDFC";
  else if (lower.includes("sbi")) base.bank = "SBI";
  else if (lower.includes("icici")) base.bank = "ICICI";
  else if (lower.includes("axis")) base.bank = "Axis";

  if (lower.includes("credit card")) base.card_type = "credit";
  else if (lower.includes("debit card") || lower.includes("atm card"))
    base.card_type = "debit";
  else if (lower.includes("rupay")) base.card_type = "rupay";

  if (lower.includes("shaadi") || lower.includes("married") || transcript.includes("शादी")) {
    base.marital_status = "married";
  }

  if (
    lower.includes("8th class") ||
    lower.includes("beti") ||
    lower.includes("beta") ||
    transcript.includes("बेटी")
  ) {
    if (base.kids.length === 0) {
      base.kids.push({
        age: lower.includes("8th class") ? 13 : null,
        class: lower.includes("8th class") ? "8th" : null,
      });
    }
  }

  if (
    lower.includes("apna ghar") ||
    lower.includes("own house") ||
    lower.includes("khud ka ghar")
  ) {
    base.owns_home = true;
  } else if (lower.includes("kiraye") || lower.includes("rent")) {
    base.owns_home = false;
  }

  const parsedIncome = parseMockIncome(transcript);
  if (parsedIncome !== null) {
    base.approx_monthly_income = parsedIncome;
  }

  base.missing_fields = computeMissingFields(base);
  return base;
}

export function mockFollowupQuestion(profile: Profile): string {
  if (profile.approx_monthly_income === null) {
    return "Aapki mahine ki lagbhag kamai kitni hai — jaise 15 hazaar, 25 hazaar, ya usse zyada?";
  }
  if (profile.employer_type === null) {
    return "Aap private job karte hain, sarkari naukri mein hain, ya apna khud ka kaam chalate hain?";
  }
  if (profile.has_pf === null && profile.employer_type === "private") {
    return "Kya aapki salary se har mahine PF kat-ta hai?";
  }
  if (profile.card_type === null) {
    return "Aapka kaunsa bank card hai — Debit card, Credit card, ya RuPay card?";
  }
  return "Kya aap apne khud ke ghar mein rehte hain ya kiraye par?";
}

export function mockClaimGuide(benefit: Benefit, profile: Profile): ClaimGuide {
  const cityNote = profile.city ? ` (${profile.city})` : "";
  const steps = benefit.claim_steps_hint.slice(0, 3);
  while (steps.length < 3) {
    steps.push("Official portal par jaakar Aadhaar aur bank details verify karein.");
  }

  const whatsapp_text = [
    `*${benefit.name}* — Claim Checklist`,
    `Estimated Value: ₹${benefit.est_value_inr.toLocaleString("en-IN")}`,
    "",
    `*Zaroori Documents:*`,
    ...benefit.documents.map((d) => `• ${d}`),
    "",
    `*3-Step Process:*`,
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    benefit.source_url !== "TODO_VERIFY"
      ? `Official link: ${benefit.source_url}`
      : `Note: Apne HR / official portal par details confirm karein.`,
  ].join("\n");

  const hr_email =
    benefit.category === "private"
      ? {
        subject: `Request for ${benefit.name} Details & Enrollment`,
        body: `Hi HR Team,\n\nI would like to check my eligibility and process for "${benefit.name}"${cityNote}.\n\nCould you please share the enrollment steps, required documents, and current policy window on our HRMS portal?\n\nThanks & regards,\n[Your Name]\n[Employee ID]`,
      }
      : null;

  return {
    steps,
    documents_checklist: benefit.documents,
    whatsapp_text,
    hr_email,
  };
}

// ============================================================================
// Live LLM Entrypoints
// ============================================================================

export async function extractProfileWithLlm(
  transcript: string,
  existingProfile?: Profile | null
): Promise<{
  profile: Profile;
  usedMockFallback: boolean;
  rateLimited?: boolean;
}> {
  if (isMockMode()) {
    return {
      profile: mockExtractProfile(transcript, existingProfile),
      usedMockFallback: false,
    };
  }

  const prompt = `Extract structured facts from the user's Hinglish/Devanagari/English transcript into STRICT JSON.
Rules:
- Unknown or unmentioned fields MUST be null, NEVER guessed.
- Normalize city and bank names to Roman English.
- If existing_profile is provided, merge new facts from transcript into it without erasing known fields.
- employer_type must be one of: "private" | "govt" | "self_employed" | "unemployed" | null.
- marital_status must be one of: "single" | "married" | "widowed" | "divorced" | null.
- approx_monthly_income must be a number in INR or null.
- missing_fields must list any of ["employer_type", "approx_monthly_income", "has_pf", "card_type"] that remain null.

Existing profile: ${JSON.stringify(existingProfile ?? null)}
Transcript: ${JSON.stringify(transcript)}

Return ONLY JSON matching:
{
  "city": string | null,
  "state": string | null,
  "occupation": string | null,
  "employer_type": "private" | "govt" | "self_employed" | "unemployed" | null,
  "has_pf": boolean | null,
  "has_esic": boolean | null,
  "bank": string | null,
  "card_type": string | null,
  "marital_status": "single" | "married" | "widowed" | "divorced" | null,
  "kids": [{"age": number | null, "class": string | null}],
  "approx_monthly_income": number | null,
  "owns_home": boolean | null,
  "age": number | null,
  "missing_fields": string[]
}`;

  try {
    const profile = await generateStructuredJson(prompt, ProfileSchema, false);
    return { profile, usedMockFallback: false };
  } catch (err) {
    console.warn("LLM extract failed, falling back to MOCK_MODE:", err);
    return {
      profile: mockExtractProfile(transcript, existingProfile),
      usedMockFallback: true,
      rateLimited: err instanceof RateLimitError,
    };
  }
}

const FollowupSchema = z.object({
  question: z.string().min(3),
  target_field: z.string(),
});

export async function generateFollowupWithLlm(profile: Profile): Promise<{
  question: string;
  target_field: string;
  usedMockFallback: boolean;
  rateLimited?: boolean;
}> {
  if (isMockMode()) {
    const target_field = profile.missing_fields[0] ?? "approx_monthly_income";
    return {
      question: mockFollowupQuestion(profile),
      target_field,
      usedMockFallback: false,
    };
  }

  const prompt = `Given this user profile JSON, ask ONE short, polite Roman-script Hinglish follow-up question (max 18 words) to fill the most important missing field from missing_fields (priority: approx_monthly_income, employer_type, has_pf, card_type).
Profile: ${JSON.stringify(profile)}

Return ONLY JSON:
{ "question": string, "target_field": string }`;

  try {
    const res = await generateStructuredJson(prompt, FollowupSchema, true);
    return { ...res, usedMockFallback: false };
  } catch (err) {
    console.warn("LLM followup failed, falling back to MOCK_MODE:", err);
    return {
      question: mockFollowupQuestion(profile),
      target_field: profile.missing_fields[0] ?? "approx_monthly_income",
      usedMockFallback: true,
      rateLimited: err instanceof RateLimitError,
    };
  }
}

export async function generateClaimGuideWithLlm(
  benefit: Benefit,
  profile: Profile
): Promise<{
  guide: ClaimGuide;
  usedMockFallback: boolean;
  rateLimited?: boolean;
}> {
  if (isMockMode()) {
    return {
      guide: mockClaimGuide(benefit, profile),
      usedMockFallback: false,
    };
  }

  const prompt = `Help an Indian user claim this benefit.
Benefit: ${JSON.stringify(benefit)}
User Profile: ${JSON.stringify(profile)}

Return ONLY JSON with:
- "steps": array of exactly 3 short, clear Roman-script Hinglish action steps.
- "documents_checklist": array of required documents.
- "whatsapp_text": ready-to-send WhatsApp checklist message in Roman-script Hinglish with bullets.
- "hr_email": ${benefit.category === "private"
      ? '{ "subject": string, "body": string } addressed to HR'
      : "null (must be null for govt schemes)"
    }.`;

  try {
    const guide = await generateStructuredJson(prompt, ClaimGuideSchema, false);
    if (benefit.category !== "private") {
      guide.hr_email = null;
    }
    return { guide, usedMockFallback: false };
  } catch (err) {
    console.warn("LLM claim failed, falling back to MOCK_MODE:", err);
    return {
      guide: mockClaimGuide(benefit, profile),
      usedMockFallback: true,
      rateLimited: err instanceof RateLimitError,
    };
  }
}
