export type SttProvider = "webspeech" | "sarvam" | "groq";

export interface SttOptions {
  lang?: string;
  languageMode?: "hi" | "en" | "auto";
  onInterim?: (transcript: string) => void;
  signal?: AbortSignal;
}

export interface SttResult {
  transcript: string;
  provider: SttProvider;
  durationMs?: number;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

async function runWebSpeech(options: SttOptions): Promise<SttResult> {
  const Recognition = getSpeechRecognitionCtor();
  if (!Recognition) {
    throw new Error("UNSUPPORTED_BROWSER");
  }
  const lang = options.lang ?? "hi-IN";

  return new Promise<SttResult>((resolve, reject) => {
    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalTranscript = "";
    let interimTranscript = "";
    let settled = false;

    const cleanup = () => {
      if (options.signal) {
        options.signal.removeEventListener("abort", onAbort);
      }
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        recognition.abort();
      } catch {
        // ignore abort errors
      }
      resolve({
        transcript: (finalTranscript || interimTranscript).trim(),
        provider: "webspeech",
      });
    };

    if (options.signal) {
      if (options.signal.aborted) {
        onAbort();
        return;
      }
      options.signal.addEventListener("abort", onAbort);
    }

    recognition.onresult = (event) => {
      let currentInterim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0]?.transcript ?? "";
        if (res.isFinal) {
          finalTranscript += `${text} `;
        } else {
          currentInterim += text;
        }
      }
      interimTranscript = currentInterim;
      const combined = `${finalTranscript}${interimTranscript}`.trim();
      if (combined && options.onInterim) {
        options.onInterim(combined);
      }
    };

    recognition.onerror = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        reject(new Error("MIC_DENIED"));
        return;
      }
      if (event.error === "aborted") {
        resolve({
          transcript: (finalTranscript || interimTranscript).trim(),
          provider: "webspeech",
        });
        return;
      }
      reject(new Error(`STT_ERROR:${event.error}`));
    };

    recognition.onend = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        transcript: (finalTranscript || interimTranscript).trim(),
        provider: "webspeech",
      });
    };

    try {
      recognition.start();
    } catch (err) {
      settled = true;
      cleanup();
      reject(err);
    }
  });
}

async function recordWithMediaRecorder(options: SttOptions): Promise<SttResult> {
  if (
    typeof window === "undefined" ||
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === "undefined"
  ) {
    return runWebSpeech(options);
  }

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    throw new Error("MIC_DENIED");
  }

  const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
    ? "audio/webm;codecs=opus"
    : MediaRecorder.isTypeSupported("audio/mp4")
      ? "audio/mp4"
      : "";

  const recorder = mimeType
    ? new MediaRecorder(stream, { mimeType })
    : new MediaRecorder(stream);

  const chunks: BlobPart[] = [];
  const startedAt = Date.now();

  return new Promise<SttResult>((resolve, reject) => {
    let audioCtx: AudioContext | null = null;
    let maxTimer: number | null = null;
    let rafId = 0;
    let stopped = false;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      if (maxTimer) window.clearTimeout(maxTimer);
      stream.getTracks().forEach((tr) => tr.stop());
      audioCtx?.close().catch(() => { });
      if (options.signal) {
        options.signal.removeEventListener("abort", stopRecording);
      }
    };

    const stopRecording = () => {
      if (stopped) return;
      stopped = true;
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    };

    if (options.signal) {
      if (options.signal.aborted) {
        cleanup();
        resolve({ transcript: "", provider: "groq" });
        return;
      }
      options.signal.addEventListener("abort", stopRecording);
    }

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = async () => {
      const durationMs = Date.now() - startedAt;
      cleanup();
      const blob = new Blob(chunks, {
        type: mimeType || "audio/webm",
      });

      if (durationMs < 500 || blob.size < 800) {
        resolve({ transcript: "", provider: "groq", durationMs });
        return;
      }
      if (blob.size > 20 * 1024 * 1024) {
        reject(new Error("AUDIO_TOO_LARGE"));
        return;
      }

      try {
        const form = new FormData();
        form.append("file", blob, mimeType.includes("mp4") ? "audio.mp4" : "audio.webm");
        form.append("language", options.languageMode ?? "hi");
        form.append("durationMs", String(durationMs));

        const res = await fetch("/api/stt", { method: "POST", body: form });
        if (!res.ok) {
          throw new Error(`STT_HTTP_${res.status}`);
        }
        const data = (await res.json()) as {
          text?: string;
          durationMs?: number;
        };
        resolve({
          transcript: (data.text || "").trim(),
          provider: "groq",
          durationMs: data.durationMs ?? durationMs,
        });
      } catch {
        // Automatic fallback to Web Speech if /api/stt fails
        try {
          const fallbackRes = await runWebSpeech(options);
          resolve(fallbackRes);
        } catch (fbErr) {
          reject(fbErr);
        }
      }
    };

    // Silence detection (~1.5s of low RMS after speech) + 25s max cap
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioCtx = new Ctx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const buf = new Uint8Array(analyser.fftSize);
      let sawSpeech = false;
      let lastLoudAt = Date.now();

      const monitor = () => {
        if (stopped) return;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buf.length);
        if (rms > 0.025) {
          sawSpeech = true;
          lastLoudAt = Date.now();
        } else if (sawSpeech && Date.now() - lastLoudAt > 1500) {
          stopRecording();
          return;
        }
        rafId = requestAnimationFrame(monitor);
      };
      rafId = requestAnimationFrame(monitor);
    } catch {
      // Ignore AudioContext silence detection errors
    }

    maxTimer = window.setTimeout(stopRecording, 25000);
    recorder.start(250);
  });
}

/**
 * Single provider-swappable STT entry point.
 */
export async function captureSpeech(
  options: SttOptions = {}
): Promise<SttResult> {
  const provider = (process.env.NEXT_PUBLIC_STT_PROVIDER ||
    process.env.STT_PROVIDER ||
    "groq") as SttProvider;

  if (provider === "sarvam") {
    // TODO: Implement Sarvam AI Saarika STT via /api/stt
    throw new Error("STT provider 'sarvam' is stubbed.");
  }

  if (provider === "groq") {
    return recordWithMediaRecorder(options);
  }

  return runWebSpeech(options);
}
