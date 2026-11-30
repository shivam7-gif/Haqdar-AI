const WORD_TO_NUM: Record<string, number> = {
  // English cardinals & ordinals
  one: 1,
  first: 1,
  two: 2,
  second: 2,
  three: 3,
  third: 3,
  four: 4,
  fourth: 4,
  five: 5,
  fifth: 5,
  six: 6,
  sixth: 6,
  seven: 7,
  seventh: 7,
  eight: 8,
  eighth: 8,
  nine: 9,
  ninth: 9,
  ten: 10,
  tenth: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,

  // Hindi / Hinglish cardinals & ordinals
  ek: 1,
  pehla: 1,
  pahla: 1,
  do: 2,
  dusra: 2,
  doosra: 2,
  teen: 3,
  teesra: 3,
  tisra: 3,
  char: 4,
  chaar: 4,
  chautha: 4,
  paanch: 5,
  panch: 5,
  panchwa: 5,
  chhah: 6,
  chhe: 6,
  chhatha: 6,
  saat: 7,
  satwa: 7,
  aath: 8,
  aathwa: 8,
  nau: 9,
  nauwa: 9,
  das: 10,
  daswa: 10,
  gyarah: 11,
  barah: 12,
  terah: 13,
  chaudah: 14,
  pandrah: 15,
  solah: 16,
};

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
};

function normalizeDevanagariDigits(input: string): string {
  return input.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
}

/**
 * Parses voice commands like:
 * - "Number 2 claim karo"
 * - "do number claim karo"
 * - "claim number two"
 * - "dusra wala dikhao"
 * Returns 1-based benefit number or null if no claim command detected.
 */
export function parseClaimCommand(transcript: string): number | null {
  const normalized = normalizeDevanagariDigits(transcript).toLowerCase().trim();
  if (!normalized) return null;

  // Must look like a claim / select intent or explicitly mention "number X"
  const hasIntent =
    /\b(claim|karo|karna|dikhao|batao|open|kholo|select|choose|wala|wali|number|no\.?)\b/.test(
      normalized
    );
  if (!hasIntent) return null;

  // 1. Check for numeric digits (e.g. "number 2", "2 claim karo", "#3")
  const digitMatch = normalized.match(/\b(\d{1,2})\b/);
  if (digitMatch) {
    const num = parseInt(digitMatch[1], 10);
    if (num >= 1 && num <= 20) return num;
  }

  // 2. Check for Hindi/English number words
  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);
  for (const token of tokens) {
    if (token in WORD_TO_NUM) {
      return WORD_TO_NUM[token];
    }
  }

  return null;
}

export type WorkspaceCommand =
  | { type: "claim"; num: number }
  | { type: "details"; num: number }
  | { type: "rescan" }
  | { type: "profile" };

export function parseWorkspaceCommand(transcript: string): WorkspaceCommand | null {
  const normalized = normalizeDevanagariDigits(transcript).toLowerCase().trim();
  if (!normalized) return null;

  if (/\b(dobara|rescan|naya scan|new scan|reset)\b/.test(normalized)) {
    return { type: "rescan" };
  }
  if (/\b(profile dikhao|mera profile|show profile|profile)\b/.test(normalized) && normalized.length < 28) {
    return { type: "profile" };
  }

  const num = parseClaimCommand(normalized);
  if (num !== null) {
    if (/\b(baare|bare|detail|details|kya hai|explain|batao)\b/.test(normalized) && !/\bclaim\b/.test(normalized)) {
      return { type: "details", num };
    }
    return { type: "claim", num };
  }

  return null;
}
