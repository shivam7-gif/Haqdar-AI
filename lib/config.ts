export function hasGroqKey(): boolean {
  return Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim());
}

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
}

/**
 * Runs in demo mode automatically when MOCK_MODE=true OR no LLM API key is configured.
 */
export function isDemoMode(): boolean {
  if (process.env.MOCK_MODE === "true") return true;
  const provider = process.env.LLM_PROVIDER || "groq";
  if (provider === "groq") return !hasGroqKey();
  if (provider === "gemini") return !hasGeminiKey();
  return true;
}
