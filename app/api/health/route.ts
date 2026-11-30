import { NextRequest, NextResponse } from "next/server";
import { hasGroqKey, isDemoMode } from "@/lib/config";

export async function GET(req: NextRequest) {
  const deep = req.nextUrl.searchParams.get("deep") === "1";
  const mock = isDemoMode();
  const keyPresent = hasGroqKey();
  const llmProvider = process.env.LLM_PROVIDER || "groq";
  const sttProvider = process.env.STT_PROVIDER || "groq";
  const ttsProvider = process.env.TTS_PROVIDER || "auto";

  const llmStatus: { ok: boolean; latencyMs: number; model: string } = {
    ok: mock || keyPresent,
    latencyMs: 0,
    model: process.env.GROQ_LLM_MODEL || "openai/gpt-oss-120b",
  };

  // Only call external provider when ?deep=1 is explicitly requested
  if (deep && !mock && llmProvider === "groq" && keyPresent) {
    const t0 = Date.now();
    try {
      const res = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      });
      llmStatus.ok = res.ok;
      llmStatus.latencyMs = Date.now() - t0;
    } catch {
      llmStatus.ok = false;
      llmStatus.latencyMs = Date.now() - t0;
    }
  }

  return NextResponse.json({
    ok: true,
    demoMode: mock,
    hasGroqKey: keyPresent,
    providers: {
      llm: { provider: llmProvider, ...llmStatus },
      stt: {
        provider: sttProvider,
        model: process.env.GROQ_STT_MODEL || "whisper-large-v3-turbo",
        ok: sttProvider === "webspeech" || mock || keyPresent,
      },
      tts: {
        provider: ttsProvider,
        model: process.env.GROQ_TTS_MODEL || "canopylabs/orpheus-v1-english",
        ok: true,
      },
    },
  });
}
