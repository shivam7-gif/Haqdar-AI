export type TtsProvider = "auto" | "groq" | "browser" | "sarvam";

export interface TtsOptions {
  lang?: string;
  rate?: number;
  languageMode?: "hinglish" | "english";
  signal?: AbortSignal;
}

const HINGLISH_MARKERS =
  /\b(aap|aapka|aapke|aapki|hain|hai|hoon|karo|karein|mein|batao|dekho|mil|chhoda|rupaye|hazaar|lakh|sarkari|yojana|mahina|kamai|shaadi|beti|ghar|kya|nahi|haan)\b/i;

const NUMBER_WORDS: Record<string, string> = {
  "15000": "pandrah hazaar",
  "10000": "das hazaar",
  "12000": "barah hazaar",
  "20000": "bees hazaar",
  "25000": "pachis hazaar",
  "30000": "tees hazaar",
  "50000": "pachaas hazaar",
  "78000": "athattar hazaar",
  "100000": "ek lakh",
  "200000": "do lakh",
  "500000": "paanch lakh",
  "700000": "saat lakh",
};

let activeAudio: HTMLAudioElement | null = null;
let loggedGroqWarning = false;

export function cleanSpeechText(raw: string, isHinglish: boolean): string {
  let out = raw
    .replace(/[*_`#>~]/g, " ")
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "")
    .replace(/₹\s*/g, "rupaye ")
    .replace(/\s+/g, " ")
    .trim();

  if (isHinglish) {
    out = out.replace(/\b(\d{1,3}(?:,\d{2,3})+|\d{4,7})\b/g, (m) => {
      const digits = m.replace(/,/g, "");
      return NUMBER_WORDS[digits] || m;
    });
  }
  return out;
}

function isEnglishSpeech(text: string, mode?: "hinglish" | "english"): boolean {
  if (mode === "english") return true;
  if (/[\u0900-\u097F]/.test(text)) return false;
  if (HINGLISH_MARKERS.test(text)) return false;
  return true;
}

export function cancelSpeech() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = "";
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

async function speakViaBrowser(
  cleanText: string,
  lang: string,
  rate: number,
  signal?: AbortSignal
): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }

  return new Promise<void>((resolve) => {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = rate;

    const voices = synth.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
      voices.find((v) => v.lang.toLowerCase() === "en-in");
    if (preferred) utterance.voice = preferred;

    let done = false;
    const safetyTimer = setTimeout(
      () => finish(),
      Math.max(8000, cleanText.length * 140)
    );

    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(safetyTimer);
      if (signal) signal.removeEventListener("abort", onAbort);
      resolve();
    };

    const onAbort = () => {
      synth.cancel();
      finish();
    };

    if (signal) {
      if (signal.aborted) {
        finish();
        return;
      }
      signal.addEventListener("abort", onAbort);
    }

    utterance.onend = finish;
    utterance.onerror = finish;
    synth.speak(utterance);
  });
}

async function speakViaGroq(
  cleanText: string,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: cleanText }),
      signal,
    });
    if (!res.ok) return false;

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    return new Promise<boolean>((resolve) => {
      const audio = new Audio(url);
      activeAudio = audio;
      let done = false;

      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        URL.revokeObjectURL(url);
        if (activeAudio === audio) activeAudio = null;
        if (signal) signal.removeEventListener("abort", onAbort);
        resolve(ok);
      };

      const onAbort = () => {
        audio.pause();
        finish(true);
      };

      if (signal) {
        if (signal.aborted) {
          finish(true);
          return;
        }
        signal.addEventListener("abort", onAbort);
      }

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.play().catch(() => finish(false));
    });
  } catch {
    return false;
  }
}

/**
 * Single provider-swappable TTS entry point.
 */
export async function speakText(
  text: string,
  options: TtsOptions = {}
): Promise<void> {
  const raw = text.trim();
  if (!raw) return;

  cancelSpeech();

  const provider = (process.env.NEXT_PUBLIC_TTS_PROVIDER ||
    process.env.TTS_PROVIDER ||
    "auto") as TtsProvider;

  if (provider === "sarvam") {
    // TODO: Implement Sarvam AI Bulbul TTS via /api/tts
    // POST https://api.sarvam.ai/text-to-speech
    // Headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" }
    // Body: { inputs: [cleanText], target_language_code: "hi-IN", speaker: "meera", model: "bulbul:v1" }
  }

  const english = isEnglishSpeech(raw, options.languageMode);
  const cleanText = cleanSpeechText(raw, !english);

  if (provider === "groq" && !english) {
    if (!loggedGroqWarning) {
      loggedGroqWarning = true;
      console.warn("Groq TTS is English-only");
    }
    await speakViaBrowser(
      cleanText,
      options.lang ?? "hi-IN",
      options.rate ?? 0.95,
      options.signal
    );
    return;
  }

  if ((provider === "auto" || provider === "groq") && english) {
    const ok = await speakViaGroq(cleanText, options.signal);
    if (ok) return;
  }

  await speakViaBrowser(
    cleanText,
    options.lang ?? "hi-IN",
    options.rate ?? 0.95,
    options.signal
  );
}
