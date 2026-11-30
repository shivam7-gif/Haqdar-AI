import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateFollowupWithLlm } from "@/lib/llm";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ProfileSchema } from "@/lib/types";

const FollowupRequestSchema = z.object({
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
    const parsed = FollowupRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await generateFollowupWithLlm(parsed.data.profile);
    const headers: Record<string, string> = {};
    if (result.usedMockFallback) headers["X-Fallback"] = "mock";
    if (result.rateLimited) headers["X-Rate-Limited"] = "true";

    return NextResponse.json(
      {
        question: result.question,
        target_field: result.target_field,
        fallback: result.usedMockFallback,
      },
      { headers }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to generate follow-up",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
