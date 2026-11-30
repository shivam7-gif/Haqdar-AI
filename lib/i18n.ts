export type AppLang = "hinglish" | "english";

export const COPY = {
  hinglish: {
    headerTitle: "VOICE RADAR",
    status: {
      idle: "Ready",
      listening: "Sun raha hoon",
      thinking: "Soch raha hoon",
      speaking: "Bol raha hoon",
    },
    chatOpening:
      "Namaste! Apne baare mein 20 second bolo: kahan rehte ho, kya kaam karte ho, PF ya bank account hai ya nahi.",
    chatPlaceholder: "Yahan type karein...",
    send: "Bhejo",
    stop: "Roko",
    skip: "Skip",
    micDenied:
      "Mic allow nahi hai. Address bar ke lock icon se allow karein, ya neeche type karein.",
    retryMic: "Dobara try karein",
    quickReplies: {
      claimOne: "Number 1 claim karo",
      addIncome: "Income batao",
      rescan: "Dobara scan karo",
    },
    emptyHeading: "AAPKA RADAR YAHAN DIKHEGA",
    emptySub:
      "Left mein mic dabakar 20 second bolein, ya neeche ek demo persona try karein.",
    tryThis: "Try this",
    heroLabel: "AAPKE HAQ MEIN",
    heroCaption: "Sarkari aur corporate cash/subsidy jo aap claim kar sakte hain.",
    heroNothing: "Kuch aur batao, abhi match nahi hua",
    coverLine: "bima suraksha (cover)",
    coverTooltip: "Cover = bima suraksha, seedha cash nahi.",
    checkCountPrefix: "aur schemes check karein",
    showAll: "Sab dikhao",
    showLess: "Kam dikhao",
    tabs: {
      govt: "Sarkari Haq",
      private: "Private Perks",
    },
    filters: {
      all: "Sab",
      matched: "Matched",
      maybe: "Check karein",
    },
    confidence: {
      high: "Pakka match",
      medium: "Check karna padega",
    },
    claimBtn: "Claim karo",
    detailsLink: "Details",
    lifeEvents: [
      { id: "shaadi", label: "Shaadi hui" },
      { id: "baby", label: "Baby hua" },
      { id: "naya_job", label: "Naya job" },
      { id: "ghar", label: "Ghar kharida" },
      { id: "admission", label: "Bachche ka admission" },
      { id: "retirement", label: "Retirement" },
    ],
    collapsibles: {
      breakdown: "Value breakdown",
      documents: "Documents ready?",
      lifeEvents: "Life events",
      reminders: "Kya karna hai (reminders)",
    },
    disclaimer: "Indicative eligibility hai. Official portal pe confirm karein.",
  },
  english: {
    headerTitle: "VOICE RADAR",
    status: {
      idle: "Ready",
      listening: "Listening",
      thinking: "Thinking",
      speaking: "Speaking",
    },
    chatOpening:
      "Hello! Tell us about yourself in 20 seconds: your city, work, PF, or bank account.",
    chatPlaceholder: "Type here...",
    send: "Send",
    stop: "Stop",
    skip: "Skip",
    micDenied:
      "Mic is blocked. Allow it from the address bar lock icon, or type below.",
    retryMic: "Try again",
    quickReplies: {
      claimOne: "Claim number 1",
      addIncome: "Add income",
      rescan: "Scan again",
    },
    emptyHeading: "YOUR RADAR WILL APPEAR HERE",
    emptySub:
      "Tap the mic on the left for 20 seconds, or try a demo persona below.",
    tryThis: "Try this",
    heroLabel: "YOUR ELIGIBLE VALUE",
    heroCaption: "Government and corporate cash/subsidies you can claim.",
    heroNothing: "Tell us a bit more, no matches yet",
    coverLine: "insurance cover",
    coverTooltip: "Cover = insurance protection, not direct cash.",
    checkCountPrefix: "more schemes to check",
    showAll: "Show all",
    showLess: "Show less",
    tabs: {
      govt: "Govt Schemes",
      private: "Private Perks",
    },
    filters: {
      all: "All",
      matched: "Matched",
      maybe: "Check",
    },
    confidence: {
      high: "Strong match",
      medium: "Needs check",
    },
    claimBtn: "Claim now",
    detailsLink: "Details",
    lifeEvents: [
      { id: "shaadi", label: "Got married" },
      { id: "baby", label: "Had a baby" },
      { id: "naya_job", label: "New job" },
      { id: "ghar", label: "Bought home" },
      { id: "admission", label: "School admission" },
      { id: "retirement", label: "Retirement" },
    ],
    collapsibles: {
      breakdown: "Value breakdown",
      documents: "Documents ready?",
      lifeEvents: "Life events",
      reminders: "Next steps (reminders)",
    },
    disclaimer: "Indicative eligibility. Please confirm on official portals.",
  },
} as const;
