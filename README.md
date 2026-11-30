# HaqDaar — *Aapka haq, aapki awaaz se.*

HaqDaar is a voice-first **unclaimed money & perks radar** for Indian users. Speak for 20 seconds in Hinglish, Hindi, or English; HaqDaar extracts a structured profile, asks at most one follow-up question, runs a deterministic rule engine over government schemes and corporate/bank perks, and generates a 3-step claim kit with a WhatsApp checklist and HR email draft.

![HaqDaar Landing Page](docs/landing.png)
![HaqDaar Voice Radar](docs/app.png)

## Quick Start (One Command)

```bash
docker compose up --build
```

Open **[http://localhost:3000](http://localhost:3000)** — works out of the box with **zero API keys** and **no `.env` file** (automatically runs in demo mode when `GROQ_API_KEY` is not set).

### Local Dev (without Docker)

```bash
npm install
npm run dev
```

## Optional: Enable Live Groq AI

1. Get a free API key from [console.groq.com](https://console.groq.com).
2. Copy `.env.example` to `.env` and set `GROQ_API_KEY=...` (or pass `GROQ_API_KEY=... docker compose up --build`).
3. **Note on Groq TTS**: `canopylabs/orpheus-v1-english` is English-only. With `TTS_PROVIDER=auto`, English speech uses Groq Orpheus while Hinglish/Hindi speech automatically uses browser `speechSynthesis` (`hi-IN`).
4. Check provider status at `http://localhost:3000/api/health` (or `/api/health?deep=1`).

## Architecture

- **Voice (`lib/voice/stt.ts`, `lib/voice/tts.ts`)**: MediaRecorder + Groq Whisper (`whisper-large-v3-turbo`) with automatic Web Speech (`hi-IN`) fallback; Orpheus / browser `speechSynthesis` TTS.
- **LLM (`lib/llm.ts`)**: Strict Zod-validated JSON extraction (`extract`, `followup`, `claim`) via Groq with automatic demo fallback.
- **Deterministic Matcher (`lib/matcher.ts`, `data/benefits.json`)**: Evaluates eligibility rules in TypeScript — no LLM-guessed rupee amounts.
- **State (`lib/store.ts`)**: Browser-only `localStorage` via Zustand (zero login, zero database).
