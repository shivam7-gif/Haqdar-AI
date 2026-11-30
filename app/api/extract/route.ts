import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { extractProfileWithLlm } from "@/lib/llm";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ProfileSchema } from "@/lib/types";

const ExtractRequestSchema = z.object({
  transcript: z.string().min(1, "Transcript is required"),
  existingProfile: ProfileSchema.nullable().optional(),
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
    const parsed = ExtractRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { profile, usedMockFallback, rateLimited } =
      await extractProfileWithLlm(
        parsed.data.transcript,
        parsed.data.existingProfile
      );

    const validated = ProfileSchema.parse(profile);
    const headers: Record<string, string> = {};
    if (usedMockFallback) headers["X-Fallback"] = "mock";
    if (rateLimited) headers["X-Rate-Limited"] = "true";

    return NextResponse.json(
      { profile: validated, fallback: usedMockFallback },
      { headers }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to extract profile",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
