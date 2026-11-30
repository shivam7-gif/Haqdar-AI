"use client";

import { useState } from "react";
import { MatchSummary, Profile } from "@/lib/types";

interface DebugPanelProps {
  transcript: string;
  followupTranscript: string;
  profile: Profile | null;
  matchSummary: MatchSummary | null;
}

export function DebugPanel({
  transcript,
  followupTranscript,
  profile,
  matchSummary,
}: DebugPanelProps) {
  const [healthJson, setHealthJson] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const testProviders = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/health?deep=1");
      const data = await res.json();
      setHealthJson(JSON.stringify(data, null, 2));
    } catch {
      setHealthJson('{"error": "Failed to reach /api/health"}');
    } finally {
      setTesting(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border-2 border-[#111015] bg-white p-4 text-xs font-mono text-[#111015]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#111015]/15 pb-2">
        <span className="font-bold uppercase tracking-wider">
          Debug Panel (?debug=1)
        </span>
        <button
          type="button"
          disabled={testing}
          onClick={testProviders}
          className="rounded-full border border-[#111015] bg-[#BEFF00] px-3 py-1 text-[11px] font-bold hover:opacity-90 disabled:opacity-50"
        >
          {testing ? "Testing..." : "Test providers"}
        </button>
      </div>

      {healthJson && (
        <pre className="mb-4 max-h-40 overflow-auto rounded-xl bg-[#FFF6E5] p-2.5 text-[11px]">
          {healthJson}
        </pre>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <div className="mb-1 font-bold">Raw Transcript</div>
          <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-[#FFF6E5] p-2.5">
            {transcript || "(empty)"}
            {followupTranscript ? `\n\n[Follow-up]: ${followupTranscript}` : ""}
          </pre>
        </div>

        <div>
          <div className="mb-1 font-bold">Extracted Profile JSON</div>
          <pre className="max-h-56 overflow-auto rounded-xl bg-[#FFF6E5] p-2.5">
            {profile ? JSON.stringify(profile, null, 2) : "(null)"}
          </pre>
        </div>

        <div>
          <div className="mb-1 font-bold">Matcher Results</div>
          <pre className="max-h-56 overflow-auto rounded-xl bg-[#FFF6E5] p-2.5">
            {matchSummary
              ? JSON.stringify(
                  {
                    total_matched_inr: matchSummary.total_matched_inr,
                    total_maybe_inr: matchSummary.total_maybe_inr,
                    matched: matchSummary.matched.map((m) => ({
                      num: m.display_number,
                      id: m.id,
                    })),
                    maybe: matchSummary.maybe.map((m) => ({
                      num: m.display_number,
                      id: m.id,
                      unknown: m.unknown_fields,
                    })),
                  },
                  null,
                  2
                )
              : "(null)"}
          </pre>
        </div>
      </div>
    </section>
  );
}
