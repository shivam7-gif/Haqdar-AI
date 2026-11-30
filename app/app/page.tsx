"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  FileDown,
  GitCompare,
  LayoutDashboard,
  MessageSquare,
  Mic,
  MoreHorizontal,
  RotateCcw,
  Send,
  Square,
  VolumeX,
} from "lucide-react";
import { BenefitCard } from "@/components/BenefitCard";
import { DebugPanel } from "@/components/DebugPanel";
import { ProfileChips } from "@/components/ProfileChips";
import { CardSkeleton } from "@/components/Skeletons";
import { AppShell } from "@/components/app/AppShell";
import { ChatBubble } from "@/components/app/ChatBubble";
import { ClaimDrawer } from "@/components/app/ClaimDrawer";
import { CompareBar } from "@/components/app/CompareBar";
import { CompareModal } from "@/components/app/CompareModal";
import { DocumentsVault } from "@/components/app/DocumentsVault";
import { FamilySwitcher } from "@/components/app/FamilySwitcher";
import { HeroCounter } from "@/components/app/HeroCounter";
import { LifeEventsStrip } from "@/components/app/LifeEventsStrip";
import { NextActionCard } from "@/components/app/NextActionCard";
import { RemindersCard } from "@/components/app/RemindersCard";
import { StatusPill, VoiceLoopState } from "@/components/app/StatusPill";
import { ValueDonut } from "@/components/app/ValueDonut";
import { VoiceCommandsPopover } from "@/components/app/VoiceCommandsPopover";
import { Waveform } from "@/components/app/Waveform";
import { ClickSpark } from "@/components/reactbits/ClickSpark";
import { Magnet } from "@/components/reactbits/Magnet";
import { Noise } from "@/components/reactbits/Noise";
import { getBenefitType } from "@/lib/human-labels";
import { COPY } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { getProfileCacheKey, useHaqDaarStore } from "@/lib/store";
import { ClaimGuide, EMPTY_PROFILE, MatchedBenefit, Profile } from "@/lib/types";
import { parseWorkspaceCommand } from "@/lib/voice-parser";
import { captureSpeech } from "@/lib/voice/stt";
import { speakText } from "@/lib/voice/tts";

const DEMO_TRANSCRIPTS: Record<string, string> = {
  shopkeeper:
    "Main Indore mein mobile repair shop chalata hoon aur beti 8th class mein hai.",
  employee:
    "Main Gurugram mein private job karta hoon, PF kat-ta hai, HDFC salary account hai aur pichle mahine shaadi hui hai.",
};

const EMPTY_CHAT_EXAMPLES = [
  "Main Indore mein mobile repair shop chalata hoon aur beti 8th class mein hai.",
  "Main Gurugram mein private job karta hoon, PF kat-ta hai, HDFC salary account hai.",
  "Meri mahine ki kamai 20,000 hai aur apna ghar hai.",
];

const IMPORTANT_FOLLOWUP_FIELDS = new Set([
  "approx_monthly_income",
  "employer_type",
  "card_type",
  "has_pf",
]);

function CollapsibleSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border-2 border-[#111015] bg-white text-[#111015]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-extrabold"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-[18px] w-[18px] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.75}
        />
      </button>
      {open && (
        <div className="border-t-2 border-[#111015]/10 p-6 pt-4">
          {children}
        </div>
      )}
    </div>
  );
}

function WorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showDebug = searchParams.get("debug") === "1";

  const {
    profile,
    transcriptHistory,
    chatMessages,
    matchSummary,
    followupDone,
    claimCache,
    compareIds,
    language,
    ttsSpeed,
    setProfileAndMatch,
    addTranscript,
    addChatMessage,
    setFollowupDone,
    cacheClaimGuide,
    saveRecentScan,
    addNotification,
    addToast,
    resetConversation,
  } = useHaqDaarStore();

  const t = COPY[language];

  const [voiceState, setVoiceState] = useState<VoiceLoopState>("idle");
  const [interimText, setInterimText] = useState("");
  const [inputText, setInputText] = useState("");
  const [mobileView, setMobileView] = useState<"chat" | "dashboard">("chat");
  const [activeTab, setActiveTab] = useState<"govt" | "private">("govt");
  const [statusFilter, setStatusFilter] = useState<"all" | "matched" | "maybe">(
    "all"
  );
  const [sortOrder, setSortOrder] = useState<"default" | "value" | "easiest">(
    "default"
  );
  const [micBlocked, setMicBlocked] = useState(false);
  const [demoNoKey, setDemoNoKey] = useState(false);
  const [insecureHttp, setInsecureHttp] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const [selectedBenefit, setSelectedBenefit] = useState<MatchedBenefit | null>(
    null
  );
  const [claimGuide, setClaimGuide] = useState<ClaimGuide | null>(null);
  const [claimLoading, setClaimLoading] = useState(false);
  const [pendingTranscript, setPendingTranscript] = useState<string | null>(null);

  const sttAbortRef = useRef<AbortController | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const initHandledRef = useRef(false);

  const stopAllVoice = useCallback(() => {
    sttAbortRef.current?.abort();
    sttAbortRef.current = null;
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    if (pendingTimerRef.current) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopAllVoice();
  }, [stopAllVoice]);

  useEffect(() => {
    // Detect demo mode (no API key) and non-localhost plain HTTP mic restriction
    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { demoMode?: boolean; hasGroqKey?: boolean }) => {
        if (d.demoMode && !d.hasGroqKey) {
          setDemoNoKey(true);
        }
      })
      .catch(() => {});

    if (
      typeof window !== "undefined" &&
      window.location.protocol === "http:" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      setInsecureHttp(true);
      setMicBlocked(true);
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, interimText, voiceState]);

  const speakSafe = useCallback(
    async (text: string) => {
      sttAbortRef.current?.abort();
      sttAbortRef.current = null;

      ttsAbortRef.current?.abort();
      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setVoiceState("speaking");
      await speakText(text, {
        lang: "hi-IN",
        rate: ttsSpeed,
        languageMode: language,
        signal: controller.signal,
      });
      setVoiceState("idle");
    },
    [language, ttsSpeed]
  );

  const allBenefits = useMemo(() => {
    if (!matchSummary) return [];
    return [...matchSummary.matched, ...matchSummary.maybe];
  }, [matchSummary]);

  // Hero totals: ONLY matched cash and matched cover
  const totals = useMemo(() => {
    const matched = matchSummary?.matched ?? [];
    return {
      cashTotal: matched
        .filter((b) => getBenefitType(b) === "cash")
        .reduce((s, b) => s + b.est_value_inr, 0),
      coverTotal: matched
        .filter((b) => getBenefitType(b) === "cover")
        .reduce((s, b) => s + b.est_value_inr, 0),
    };
  }, [matchSummary]);

  // Visible sorted/filtered benefits in active tab with exact 1..N numbering
  const visibleBenefits = useMemo(() => {
    let list = allBenefits.filter((b) => b.category === activeTab);
    if (statusFilter !== "all") {
      list = list.filter((b) => b.status === statusFilter);
    }

    list = [...list].sort((a, b) => {
      if (sortOrder === "default") {
        if (a.status !== b.status) {
          return a.status === "matched" ? -1 : 1;
        }
        return b.est_value_inr - a.est_value_inr;
      }
      if (sortOrder === "value") {
        return b.est_value_inr - a.est_value_inr;
      }
      return a.documents.length - b.documents.length;
    });

    return list.map((b, idx) => ({
      ...b,
      display_number: idx + 1,
    }));
  }, [activeTab, allBenefits, sortOrder, statusFilter]);

  const openClaimForBenefit = useCallback(
    async (benefit: MatchedBenefit) => {
      if (!profile) return;
      stopAllVoice();
      setSelectedBenefit(benefit);
      const cacheKey = getProfileCacheKey(benefit.id, profile);
      const cached = claimCache[cacheKey];

      if (cached) {
        setClaimGuide(cached);
        setClaimLoading(false);
        await speakSafe(
          cached.steps.map((s, idx) => `Step ${idx + 1}: ${s}`).join(" ")
        );
        return;
      }

      setClaimGuide(null);
      setClaimLoading(true);
      try {
        const res = await fetch("/api/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ benefit, profile }),
        });
        if (!res.ok) throw new Error("Claim API failed");
        const data = (await res.json()) as {
          guide: ClaimGuide;
          fallback?: boolean;
        };
        if (data.fallback) {
          addToast("Live AI unavailable — demo claim guide shown.", "warning");
        }
        cacheClaimGuide(cacheKey, data.guide);
        setClaimGuide(data.guide);
        setClaimLoading(false);

        await speakSafe(
          data.guide.steps.map((s, idx) => `Step ${idx + 1}: ${s}`).join(" ")
        );
      } catch {
        setClaimLoading(false);
        addToast("Claim guide load nahi ho payi.", "error");
      }
    },
    [addToast, cacheClaimGuide, claimCache, profile, speakSafe, stopAllVoice]
  );

  const processInput = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim();
      if (!clean) return;

      setInputText("");
      setInterimText("");
      addChatMessage("user", clean);
      addTranscript(clean);

      if (matchSummary && visibleBenefits.length > 0) {
        const cmd = parseWorkspaceCommand(clean);
        if (cmd) {
          if (cmd.type === "rescan") {
            resetConversation();
            addChatMessage(
              "assistant",
              "Theek hai! Naya scan shuru karte hain."
            );
            return;
          }
          if (cmd.type === "profile") {
            router.push(routes.profile);
            return;
          }
          const target = visibleBenefits.find(
            (b) => b.display_number === cmd.num
          );
          const tabLabel = activeTab === "govt" ? t.tabs.govt : t.tabs.private;
          if (!target) {
            const msg = `${tabLabel} mein number ${cmd.num} nahi mila.`;
            addChatMessage("assistant", msg);
            await speakSafe(msg);
            return;
          }
          if (cmd.type === "details") {
            try {
              sessionStorage.setItem("haqdaar:benefitReferrer", "/app");
            } catch {
              // ignore
            }
            router.push(routes.benefit(target.id));
            return;
          }
          addChatMessage(
            "assistant",
            `${tabLabel} #${target.display_number} ${target.name} khol rahe hain.`
          );
          await openClaimForBenefit(target);
          return;
        }
      }

      setVoiceState("thinking");
      try {
        const res = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript: clean,
            existingProfile: profile,
          }),
        });
        if (!res.ok) throw new Error("Extract failed");
        const data = (await res.json()) as {
          profile: Profile;
          fallback?: boolean;
        };
        const isMockFallback =
          res.headers.get("X-Fallback") === "mock" || data.fallback;
        const isRateLimited = res.headers.get("X-Rate-Limited") === "true";
        if (isRateLimited) {
          addToast("Thoda ruko, dobara try karein", "warning");
        } else if (isMockFallback) {
          addToast("Offline mode, demo data", "warning");
        }

        const nextProfile = data.profile;
        const summary = setProfileAndMatch(nextProfile);
        saveRecentScan(nextProfile, summary, [...transcriptHistory, clean]);

        const govtCount = summary.matched.filter(
          (b) => b.category === "govt"
        ).length;
        const privateCount = summary.matched.filter(
          (b) => b.category === "private"
        ).length;
        setActiveTab(privateCount > govtCount ? "private" : "govt");

        const needsFollowup =
          !followupDone &&
          nextProfile.missing_fields.some((f) =>
            IMPORTANT_FOLLOWUP_FIELDS.has(f)
          );

        if (needsFollowup) {
          setFollowupDone(true);
          const fRes = await fetch("/api/followup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profile: nextProfile }),
          });
          if (fRes.ok) {
            const fData = (await fRes.json()) as { question: string };
            addChatMessage("assistant", fData.question);
            await speakSafe(fData.question);

            if (!micBlocked) {
              try {
                const controller = new AbortController();
                sttAbortRef.current = controller;
                setVoiceState("listening");
                const sttRes = await captureSpeech({
                  lang: "hi-IN",
                  signal: controller.signal,
                  onInterim: (interim) => setInterimText(interim),
                });
                setVoiceState("idle");
                setInterimText("");
                if (sttRes.transcript) {
                  await processInput(sttRes.transcript);
                }
              } catch (err) {
                setVoiceState("idle");
                setInterimText("");
                if (
                  err instanceof Error &&
                  (err.message === "UNSUPPORTED_BROWSER" ||
                    err.message === "MIC_DENIED")
                ) {
                  setMicBlocked(true);
                }
              }
            }
            return;
          }
        }

        const cashVal = summary.matched
          .filter((b) => getBenefitType(b) === "cash")
          .reduce((s, b) => s + b.est_value_inr, 0);
        const reply = `Aapke liye ₹${cashVal.toLocaleString(
          "en-IN"
        )} ke ${summary.matched.length} matched benefits mile hain. Kisi ko claim karne ke liye bolein "Number 1 claim karo".`;
        addChatMessage("assistant", reply);
        setMobileView("dashboard");
        addToast(
          `₹${cashVal.toLocaleString("en-IN")} mil gaya! Radar dekho`,
          "success"
        );
        await speakSafe(reply);
      } catch {
        setVoiceState("idle");
        addToast("Kuch gadbad ho gayi — kripya dobara try karein.", "error");
      }
    },
    [
      activeTab,
      addChatMessage,
      addToast,
      addTranscript,
      followupDone,
      matchSummary,
      micBlocked,
      openClaimForBenefit,
      profile,
      resetConversation,
      router,
      saveRecentScan,
      setFollowupDone,
      setProfileAndMatch,
      speakSafe,
      t.tabs.govt,
      t.tabs.private,
      transcriptHistory,
      visibleBenefits,
    ]
  );

  const handleMicToggle = useCallback(async () => {
    if (voiceState === "listening") {
      sttAbortRef.current?.abort();
      sttAbortRef.current = null;
      setVoiceState("idle");
      setInterimText("");
      return;
    }

    stopAllVoice();
    setVoiceState("listening");
    setInterimText("");
    try {
      const controller = new AbortController();
      sttAbortRef.current = controller;
      const res = await captureSpeech({
        lang: "hi-IN",
        languageMode: language === "english" ? "en" : "hi",
        signal: controller.signal,
        onInterim: (tText) => setInterimText(tText),
      });
      setVoiceState("idle");
      setInterimText("");
      setMicBlocked(false);
      if (res.transcript) {
        // Show transcribed text in an editable 1-second bubble before auto-sending
        setPendingTranscript(res.transcript);
        pendingTimerRef.current = window.setTimeout(() => {
          pendingTimerRef.current = null;
          setPendingTranscript(null);
          processInput(res.transcript);
        }, 1000);
      }
    } catch (err) {
      setVoiceState("idle");
      setInterimText("");
      if (
        err instanceof Error &&
        (err.message === "UNSUPPORTED_BROWSER" || err.message === "MIC_DENIED")
      ) {
        setMicBlocked(true);
        inputRef.current?.focus();
      } else {
        addToast("Voice capture fail hua — text box try karein.", "warning");
      }
    }
  }, [addToast, language, processInput, stopAllVoice, voiceState]);

  const handleRetryMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((tr) => tr.stop());
      setMicBlocked(false);
      addToast("Mic allowed!", "success");
    } catch {
      setMicBlocked(true);
      addToast("Mic still blocked in browser settings.", "error");
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.code === "Space" && !selectedBenefit && !compareOpen) {
        e.preventDefault();
        if (voiceState !== "thinking") {
          handleMicToggle();
        }
      } else if (
        /^[1-9]$/.test(e.key) &&
        visibleBenefits.length > 0 &&
        !selectedBenefit
      ) {
        const num = parseInt(e.key, 10);
        const target = visibleBenefits.find((b) => b.display_number === num);
        if (target) {
          openClaimForBenefit(target);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    compareOpen,
    handleMicToggle,
    openClaimForBenefit,
    selectedBenefit,
    visibleBenefits,
    voiceState,
  ]);

  useEffect(() => {
    if (initHandledRef.current) return;
    const persona = searchParams.get("persona");
    const autolisten = searchParams.get("autolisten");
    if (persona && DEMO_TRANSCRIPTS[persona]) {
      initHandledRef.current = true;
      resetConversation();
      setTimeout(() => {
        processInput(DEMO_TRANSCRIPTS[persona]);
      }, 150);
    } else if (autolisten === "1") {
      initHandledRef.current = true;
      setTimeout(() => {
        handleMicToggle();
      }, 200);
    }
  }, [handleMicToggle, processInput, resetConversation, searchParams]);

  const applyProfilePatch = (patch: Partial<Profile>, sourceLabel?: string): number => {
    const base = profile ?? EMPTY_PROFILE;
    const prevIds = new Set((matchSummary?.matched ?? []).map((b) => b.id));
    const prevCash = totals.cashTotal;

    const updated: Profile = { ...base, ...patch };
    const nextSummary = setProfileAndMatch(updated);
    const nextCash = nextSummary.matched
      .filter((b) => getBenefitType(b) === "cash")
      .reduce((s, b) => s + b.est_value_inr, 0);

    const newlyMatched = nextSummary.matched.filter((b) => !prevIds.has(b.id));
    if (newlyMatched.length > 0) {
      addNotification(
        `${newlyMatched.length} nayi scheme match hui (${sourceLabel ?? "Profile"})`
      );
    }
    return Math.max(0, nextCash - prevCash);
  };

  const handleFieldChipUpdate = (field: keyof Profile, value: unknown) => {
    const delta = applyProfilePatch({
      [field]: value,
      missing_fields: (profile?.missing_fields ?? []).filter((f) => f !== field),
    });
    addToast(
      delta > 0
        ? `+₹${delta.toLocaleString("en-IN")} unlocked!`
        : "Profile updated!",
      "success"
    );
  };

  const handleExportPdf = async () => {
    if (!matchSummary) return;
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("HaqDaar — Benefits Report", 14, 18);
      doc.setFontSize(11);
      doc.text(
        `Cash & Subsidy: Rs ${totals.cashTotal.toLocaleString("en-IN")} | Cover: Rs ${totals.coverTotal.toLocaleString("en-IN")}`,
        14,
        28
      );
      let y = 38;
      matchSummary.matched.forEach((b, i) => {
        if (y > 270) {
          doc.addPage();
          y = 18;
        }
        doc.text(
          `${i + 1}. ${b.name} — Rs ${b.est_value_inr.toLocaleString("en-IN")}`,
          14,
          y
        );
        y += 7;
      });
      doc.setFontSize(9);
      doc.text(t.disclaimer, 14, y + 6);
      doc.save("haqdaar-report.pdf");
      addToast("PDF downloaded!", "success");
    } catch {
      addToast("PDF export failed", "error");
    }
  };

  const govtCount = allBenefits.filter((b) => b.category === "govt").length;
  const privateCount = allBenefits.filter(
    (b) => b.category === "private"
  ).length;
  const maybeCount = matchSummary?.maybe.length ?? 0;

  const nextBestBenefit = useMemo(() => {
    if (!matchSummary || matchSummary.matched.length === 0) return null;
    return [...matchSummary.matched].sort(
      (a, b) => b.est_value_inr - a.est_value_inr
    )[0];
  }, [matchSummary]);

  const comparedBenefits = useMemo(
    () => allBenefits.filter((b) => compareIds.includes(b.id)),
    [allBenefits, compareIds]
  );

  return (
    <ClickSpark sparkColor="#BEFF00">
      <Noise opacity={0.06} />
      <AppShell>
        <div className="flex h-full flex-col overflow-hidden p-4 md:p-6">
          {/* Screen reader live status */}
          <div className="sr-only" aria-live="polite">
            {t.status[voiceState]}
          </div>

          {/* Mobile Segmented Toggle */}
          <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-full border-2 border-[#111015] bg-white p-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileView("chat")}
              className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-extrabold ${
                mobileView === "chat"
                  ? "bg-[#BEFF00] text-[#111015]"
                  : "text-[#111015]/70"
              }`}
            >
              <MessageSquare className="h-4 w-4" strokeWidth={1.75} />
              Bolo
            </button>
            <button
              type="button"
              onClick={() => setMobileView("dashboard")}
              className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-extrabold ${
                mobileView === "dashboard"
                  ? "bg-[#BEFF00] text-[#111015]"
                  : "text-[#111015]/70"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
              Radar ({allBenefits.length})
            </button>
          </div>

          {/* 2 Columns: Left Chat (400px) + Right Dashboard (flex-1) */}
          <div className="grid flex-1 min-h-0 gap-6 lg:grid-cols-[400px_1fr]">
            {/* LEFT: Chat Panel */}
            <section
              className={`flex flex-col h-full min-h-0 overflow-hidden rounded-2xl border-[3px] border-[#111015] bg-white p-6 text-[#111015] shadow-[6px_6px_0_#111015] ${
                mobileView === "chat" ? "flex" : "hidden lg:flex"
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2 border-b border-[#111015]/15 pb-3">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-xl uppercase tracking-wide">
                    {t.headerTitle}
                  </h1>
                  <StatusPill state={voiceState} lang={language} />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      stopAllVoice();
                      resetConversation();
                    }}
                    aria-label="Reset conversation"
                    className="flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] hover:bg-[#BEFF00]"
                  >
                    <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <VoiceCommandsPopover />
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 space-y-3 overflow-y-auto py-4 pr-1">
                {chatMessages.length === 0 ? (
                  <div className="space-y-4">
                    <ChatBubble
                      role="assistant"
                      text={t.chatOpening}
                      showAsterisk
                    />
                    <div className="space-y-2 pt-2">
                      {EMPTY_CHAT_EXAMPLES.map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => processInput(ex)}
                          className="w-full rounded-2xl border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-[#BEFF00] transition"
                        >
                          &ldquo;{ex}&rdquo;
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {chatMessages.map((msg, i) => {
                      const prev = chatMessages[i - 1];
                      const showAst =
                        msg.role === "assistant" &&
                        (!prev || prev.role !== "assistant");
                      return (
                        <ChatBubble
                          key={msg.id}
                          role={msg.role}
                          text={msg.text}
                          timestamp={msg.timestamp}
                          showAsterisk={showAst}
                        />
                      );
                    })}
                    {interimText && (
                      <ChatBubble role="user" text={interimText} interim />
                    )}
                    {pendingTranscript !== null && (
                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl border-2 border-[#111015] bg-[#BEFF00] px-3 py-2 text-xs font-semibold text-[#111015]">
                          <div className="text-[10px] font-bold opacity-70 mb-1">
                            Tap to edit (auto-sending)...
                          </div>
                          <input
                            type="text"
                            value={pendingTranscript}
                            onFocus={() => {
                              if (pendingTimerRef.current) {
                                window.clearTimeout(pendingTimerRef.current);
                                pendingTimerRef.current = null;
                              }
                            }}
                            onChange={(e) => setPendingTranscript(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                const val = pendingTranscript;
                                setPendingTranscript(null);
                                processInput(val);
                              }
                            }}
                            className="w-full bg-white/80 rounded px-2 py-1 text-xs font-bold focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Composer (pinned to bottom) */}
              <div className="border-t border-[#111015]/15 pt-3 space-y-2.5">
                {demoNoKey && (
                  <div
                    className="flex items-center justify-between gap-2 rounded-2xl border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3 py-1.5 text-[11px] font-semibold"
                    title="Add GROQ_API_KEY in .env or docker-compose environment to enable live Groq AI."
                  >
                    <span>
                      Demo mode: API key set nahi hai, sample data chal raha hai.
                    </span>
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#111015] bg-white text-[10px] font-extrabold">
                      ?
                    </span>
                  </div>
                )}

                {insecureHttp && (
                  <div className="rounded-2xl border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3 py-1.5 text-[11px] font-semibold">
                    Mic requires HTTPS or localhost — please type below.
                  </div>
                )}

                {micBlocked && !insecureHttp && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3 py-2 text-xs font-semibold">
                    <span>{t.micDenied}</span>
                    <button
                      type="button"
                      onClick={handleRetryMicPermission}
                      className="shrink-0 rounded-full border-[1.5px] border-[#111015] bg-[#BEFF00] px-2.5 py-1 text-[11px] font-bold"
                    >
                      {t.retryMic}
                    </button>
                  </div>
                )}

                {voiceState === "listening" && (
                  <div className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#111015] bg-[#BEFF00] px-3.5 py-2">
                    <Waveform active colorClass="bg-[#111015]" />
                    <button
                      type="button"
                      onClick={() => {
                        sttAbortRef.current?.abort();
                        sttAbortRef.current = null;
                        setVoiceState("idle");
                      }}
                      className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-white px-2.5 py-0.5 text-xs font-bold"
                    >
                      <Square className="h-3 w-3 fill-current" />
                      {t.stop}
                    </button>
                  </div>
                )}

                {voiceState === "speaking" && (
                  <div className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3.5 py-2">
                    <span className="text-xs font-bold">Bol raha hoon...</span>
                    <button
                      type="button"
                      onClick={() => {
                        ttsAbortRef.current?.abort();
                        ttsAbortRef.current = null;
                        setVoiceState("idle");
                      }}
                      className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-white px-2.5 py-0.5 text-xs font-bold"
                    >
                      <VolumeX className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {t.skip}
                    </button>
                  </div>
                )}

                {/* Max 3 state-dependent quick-reply chips */}
                {chatMessages.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {matchSummary ? (
                      <>
                        <button
                          type="button"
                          onClick={() => processInput("Number 1 claim karo")}
                          className="rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold hover:bg-[#BEFF00]"
                        >
                          {t.quickReplies.claimOne}
                        </button>
                        <button
                          type="button"
                          onClick={() => processInput("25000 mahina")}
                          className="rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold hover:bg-[#BEFF00]"
                        >
                          {t.quickReplies.addIncome}
                        </button>
                        <button
                          type="button"
                          onClick={() => processInput("Dobara scan karo")}
                          className="rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold hover:bg-[#BEFF00]"
                        >
                          {t.quickReplies.rescan}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => processInput("25000 mahina")}
                        className="rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold hover:bg-[#BEFF00]"
                      >
                        {t.quickReplies.addIncome}
                      </button>
                    )}
                  </div>
                )}

                {/* Input Row with 56px inline Mic Button */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    processInput(inputText);
                  }}
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    disabled={voiceState === "thinking"}
                    onClick={handleMicToggle}
                    aria-label="Toggle microphone"
                    className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#111015] bg-[#BEFF00] text-[#111015] transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#111015] ${
                      voiceState === "listening" ? "animate-pulse" : ""
                    }`}
                  >
                    <Mic className="h-5 w-5" strokeWidth={1.75} />
                    {micBlocked && (
                      <span
                        aria-hidden="true"
                        className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-[#111015] bg-[#FF7AC6]"
                      />
                    )}
                  </button>

                  <div className="flex flex-1 items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] p-1.5">
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={t.chatPlaceholder}
                      className="flex-1 min-w-0 bg-transparent px-2.5 py-1.5 text-sm font-medium text-[#111015] placeholder:text-[#111015]/50 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={voiceState === "thinking"}
                      aria-label={t.send}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111015] text-[#BEFF00] hover:opacity-90 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </form>

                {showDebug && (
                  <div className="text-[10px] font-mono text-[#111015]/65 text-center">
                    STT: {process.env.NEXT_PUBLIC_STT_PROVIDER || "groq"}/whisper-large-v3-turbo | LLM: groq/llama-3.3-70b | TTS: {language === "english" ? "groq/orpheus" : "browser (hi-IN)"}
                  </div>
                )}
              </div>
            </section>

            {/* RIGHT: Dashboard Panel */}
            <section
              className={`relative h-full min-h-0 overflow-y-auto pr-1 space-y-6 pb-8 ${
                mobileView === "dashboard" ? "block" : "hidden lg:block"
              }`}
            >
              {/* Overflow ⋯ menu (holds Family Switcher, Compare, PDF) */}
              {matchSummary && (
                <div className="flex justify-end">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOverflowOpen((v) => !v)}
                      aria-label="Dashboard actions"
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111015] bg-white hover:bg-[#BEFF00]"
                    >
                      <MoreHorizontal
                        className="h-[18px] w-[18px]"
                        strokeWidth={1.75}
                      />
                    </button>

                    {overflowOpen && (
                      <div className="absolute right-0 top-11 z-40 w-72 rounded-2xl border-[3px] border-[#111015] bg-white p-4 shadow-[6px_6px_0_#111015] space-y-3">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#111015]/60">
                          Family Profile
                        </div>
                        <FamilySwitcher />

                        <div className="border-t border-[#111015]/15 pt-2.5 flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowCompare((v) => !v);
                              setOverflowOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-xl border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3 py-2 text-xs font-bold hover:bg-[#BEFF00]"
                          >
                            <GitCompare
                              className="h-4 w-4"
                              strokeWidth={1.75}
                            />
                            {showCompare
                              ? "Hide compare checkboxes"
                              : "Compare benefits"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOverflowOpen(false);
                              handleExportPdf();
                            }}
                            className="flex items-center gap-2 rounded-xl border-[1.5px] border-[#111015] bg-[#FFF6E5] px-3 py-2 text-xs font-bold hover:bg-[#BEFF00]"
                          >
                            <FileDown className="h-4 w-4" strokeWidth={1.75} />
                            Download report (PDF)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {voiceState === "thinking" && !matchSummary ? (
                <div className="space-y-4">
                  <CardSkeleton />
                  <CardSkeleton />
                </div>
              ) : !matchSummary ? (
                /* Calm Empty State */
                <div className="flex flex-col justify-center py-6 space-y-8">
                  <div>
                    <Link
                      href={routes.home}
                      className="mb-3 inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-extrabold text-[#111015] hover:bg-[#BEFF00]"
                    >
                      ← Home
                    </Link>
                    <h2 className="font-display text-4xl sm:text-6xl uppercase leading-[0.95] tracking-tight text-[#111015]">
                      {t.emptyHeading}
                    </h2>
                    <p className="mt-3 max-w-xl text-base font-medium text-[#111015]/80">
                      {t.emptySub}
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    {[
                      {
                        key: "shopkeeper",
                        title: "Shopkeeper • Indore",
                        quote: DEMO_TRANSCRIPTS.shopkeeper,
                      },
                      {
                        key: "employee",
                        title: "Employee • Gurugram",
                        quote: DEMO_TRANSCRIPTS.employee,
                      },
                    ].map((p) => (
                      <div
                        key={p.key}
                        className="flex flex-col justify-between rounded-2xl border-[3px] border-[#111015] bg-white p-6 shadow-[6px_6px_0_#111015]"
                      >
                        <div>
                          <div className="text-xs font-extrabold uppercase tracking-wider text-[#111015]/60">
                            {p.title}
                          </div>
                          <p className="mt-2 text-sm font-semibold text-[#111015]">
                            &ldquo;{p.quote}&rdquo;
                          </p>
                        </div>
                        <div className="mt-5">
                          <Magnet strength={0.15}>
                            <button
                              type="button"
                              onClick={() => processInput(p.quote)}
                              className="rounded-full border-2 border-[#111015] bg-[#BEFF00] px-5 py-2 text-xs font-extrabold text-[#111015] hover:-translate-y-0.5 transition"
                            >
                              {t.tryThis}
                            </button>
                          </Magnet>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {/* a. Hero Card (lime) */}
                  <HeroCounter
                    cashTotal={totals.cashTotal}
                    coverTotal={totals.coverTotal}
                    matchedCount={matchSummary.matched.length}
                    lang={language}
                    onToast={addToast}
                  />

                  {/* b. Check karein count link (only if > 0) */}
                  {maybeCount > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setStatusFilter("maybe")}
                        className="text-sm font-bold text-[#111015] underline hover:opacity-75"
                      >
                        {maybeCount} {t.checkCountPrefix}
                      </button>
                    </div>
                  )}

                  {/* c. Profile row */}
                  {profile && (
                    <ProfileChips
                      profile={profile}
                      lang={language}
                      onUpdateField={handleFieldChipUpdate}
                      onVoiceForField={() => handleMicToggle()}
                    />
                  )}

                  {/* d. Next Best Action (pink) */}
                  <NextActionCard
                    benefit={nextBestBenefit}
                    lang={language}
                    onClaim={openClaimForBenefit}
                  />

                  {/* e. Benefits Tabs + Filter + List */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex rounded-full border-[1.5px] border-[#111015] bg-white p-1">
                        <button
                          type="button"
                          onClick={() => setActiveTab("govt")}
                          className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                            activeTab === "govt"
                              ? "bg-[#111015] text-[#BEFF00]"
                              : "text-[#111015]"
                          }`}
                        >
                          {t.tabs.govt} ({govtCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("private")}
                          className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                            activeTab === "private"
                              ? "bg-[#111015] text-[#BEFF00]"
                              : "text-[#111015]"
                          }`}
                        >
                          {t.tabs.private} ({privateCount})
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {(["all", "matched", "maybe"] as const).map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => setStatusFilter(f)}
                              className={`rounded-full border-[1.5px] border-[#111015] px-3 py-1 text-xs font-bold ${
                                statusFilter === f
                                  ? "bg-[#BEFF00]"
                                  : "bg-white hover:bg-[#FFF6E5]"
                              }`}
                            >
                              {t.filters[f]}
                            </button>
                          ))}
                        </div>

                        <select
                          value={sortOrder}
                          onChange={(e) =>
                            setSortOrder(
                              e.target.value as "default" | "value" | "easiest"
                            )
                          }
                          aria-label="Sort benefits"
                          className="rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold"
                        >
                          <option value="default">Matched first</option>
                          <option value="value">Value high to low</option>
                          <option value="easiest">Easiest first</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {visibleBenefits.map((benefit, idx) => (
                        <BenefitCard
                          key={benefit.id}
                          benefit={benefit}
                          visibleNumber={benefit.display_number}
                          profile={profile}
                          showCompare={showCompare}
                          lang={language}
                          index={idx}
                          onClaim={openClaimForBenefit}
                        />
                      ))}
                    </div>
                  </div>

                  {/* f. Collapsible secondary sections (collapsed by default) */}
                  <div className="space-y-3 pt-2">
                    <CollapsibleSection title={t.collapsibles.breakdown}>
                      <ValueDonut benefits={allBenefits} />
                    </CollapsibleSection>

                    <CollapsibleSection title={t.collapsibles.documents}>
                      <DocumentsVault benefits={matchSummary.matched} />
                    </CollapsibleSection>

                    <CollapsibleSection title={t.collapsibles.lifeEvents}>
                      <LifeEventsStrip
                        onApplyPatch={(label, patch) =>
                          applyProfilePatch(patch, label)
                        }
                      />
                    </CollapsibleSection>

                    <CollapsibleSection title={t.collapsibles.reminders}>
                      <RemindersCard benefits={matchSummary.matched} />
                    </CollapsibleSection>
                  </div>

                  {/* g. Single Footer Disclaimer */}
                  <p className="pt-2 text-center text-xs font-medium text-[#111015]/65">
                    {t.disclaimer}
                  </p>
                </>
              )}

              {showDebug && (
                <DebugPanel
                  transcript={transcriptHistory.join("\n")}
                  followupTranscript=""
                  profile={profile}
                  matchSummary={matchSummary}
                />
              )}
            </section>
          </div>
        </div>

        <CompareBar onOpenCompare={() => setCompareOpen(true)} />
        <CompareModal
          open={compareOpen}
          benefits={comparedBenefits}
          onClose={() => setCompareOpen(false)}
        />

        <ClaimDrawer
          benefit={selectedBenefit}
          guide={claimGuide}
          loading={claimLoading}
          onClose={() => {
            stopAllVoice();
            setSelectedBenefit(null);
          }}
          onReplayAudio={() => {
            if (claimGuide) {
              speakSafe(
                claimGuide.steps.map((s, i) => `Step ${i + 1}: ${s}`).join(" ")
              );
            }
          }}
        />
      </AppShell>
    </ClickSpark>
  );
}

export default function AppWorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#FFF6E5] text-sm font-bold text-[#111015]">
          Loading HaqDaar...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
