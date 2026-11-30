import { NextRequest, NextResponse } from "next/server";
import { isMockMode } from "@/lib/llm";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB

export async function POST(req: NextRequest) {
  const started = Date.now();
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
        { error: "GROQ_STT_UNAVAILABLE", fallback: true },
        { status: 503, headers: { "X-Fallback": "mock" } }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const language = String(formData.get("language") || "hi");
    const durationMs = Number(formData.get("durationMs") || 0);

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Audio file is required" },
        { status: 400 }
      );
    }

    if (durationMs > 0 && durationMs < 500) {
      return NextResponse.json(
        { error: "Recording too short (min 0.5s). Thoda aur bolein." },
        { status: 400 }
      );
    }

    if (file.size < 800) {
      return NextResponse.json(
        { error: "Audio empty hai — kripya dobara bolein." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Audio file 20 MB se zyada hai." },
        { status: 400 }
      );
    }

    const groqForm = new FormData();
    const ext = file.type.includes("mp4") ? "mp4" : "webm";
    groqForm.append("file", file, `recording.${ext}`);
    groqForm.append(
      "model",
      process.env.GROQ_STT_MODEL || "whisper-large-v3-turbo"
    );
    groqForm.append("response_format", "json");
    groqForm.append("temperature", "0");
    groqForm.append(
      "prompt",
      "Main Gurugram mein private job karta hoon, PF kat-ta hai, HDFC salary account hai."
    );

    if (language !== "auto") {
      groqForm.append("language", language === "english" ? "en" : language);
    }

    const res = await fetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: groqForm,
      }
    );

    if (res.status === 429) {
      return NextResponse.json(
        { error: "GROQ_RATE_LIMIT", fallback: true },
        { status: 429, headers: { "X-Fallback": "mock", "X-Rate-Limited": "true" } }
      );
    }

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `GROQ_STT_${res.status}: ${errText.slice(0, 150)}` },
        { status: 502 }
      );
    }

    const data = (await res.json()) as { text?: string };
    return NextResponse.json({
      text: (data.text || "").trim(),
      durationMs: Date.now() - started,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "STT failed",
      },
      { status: 500 }
    );
  }
}
