import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { isMockMode } from "@/lib/llm";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const audioCache = new Map<string, ArrayBuffer>();

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rl = checkRateLimit(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    if (isMockMode() || !process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_TTS_UNAVAILABLE" },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { text?: string };
    const text = (body.text || "").trim();
    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const model =
      process.env.GROQ_TTS_MODEL || "canopylabs/orpheus-v1-english";
    const voice = process.env.GROQ_TTS_VOICE || "troy";
    const key = crypto
      .createHash("sha256")
      .update(`${model}:${voice}:${text}`)
      .digest("hex");

    const cached = audioCache.get(key);
    if (cached) {
      return new NextResponse(cached, {
        headers: {
          "Content-Type": "audio/wav",
          "X-TTS-Cache": "hit",
        },
      });
    }

    const res = await fetch("https://api.groq.com/openai/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        voice,
        input: text,
        response_format: "wav",
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `GROQ_TTS_${res.status}: ${errText.slice(0, 150)}` },
        { status: res.status === 429 ? 429 : 502 }
      );
    }

    const buffer = await res.arrayBuffer();
    if (audioCache.size > 40) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }
    audioCache.set(key, buffer);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "audio/wav",
        "X-TTS-Cache": "miss",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "TTS failed" },
      { status: 500 }
    );
  }
}
