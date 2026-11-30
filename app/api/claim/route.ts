import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateClaimGuideWithLlm } from "@/lib/llm";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { Benefit, ProfileSchema } from "@/lib/types";

const ClaimRequestSchema = z.object({
  benefit: z.object({
    id: z.string(),
    category: z.enum(["govt", "private"]),
    type: z.enum(["cash", "cover"]).optional(),
    name: z.string(),
    short_desc: z.string(),
    est_value_inr: z.number(),
    value_note: z.string(),
    rules: z.array(z.any()),
    documents: z.array(z.string()),
    claim_steps_hint: z.array(z.string()),
    source_url: z.string(),
    last_verified: z.string().nullable(),
    verify_flag: z.boolean(),
  }),
  profile: ProfileSchema,
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rl = checkRateLimit(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSec) },
        }
      );
    }

    const body = await req.json();
    const parsed = ClaimRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid claim request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { guide, usedMockFallback, rateLimited } =
      await generateClaimGuideWithLlm(
        parsed.data.benefit as Benefit,
        parsed.data.profile
      );

    const headers: Record<string, string> = {};
    if (usedMockFallback) headers["X-Fallback"] = "mock";
    if (rateLimited) headers["X-Rate-Limited"] = "true";

    return NextResponse.json(
      { guide, fallback: usedMockFallback },
      { headers }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to generate claim guide",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
