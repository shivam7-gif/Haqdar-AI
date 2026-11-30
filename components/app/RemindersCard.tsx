"use client";

import { CalendarPlus, Clock, MessageCircle } from "lucide-react";
import { MatchedBenefit } from "@/lib/types";

function downloadIcs(title: string, description: string) {
  const dt = new Date(Date.now() + 86400000);
  const stamp = dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HaqDaar//Reminder//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@haqdaar`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${stamp}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "haqdaar-reminder.ics";
  a.click();
  URL.revokeObjectURL(url);
}

export function RemindersCard({ benefits }: { benefits: MatchedBenefit[] }) {
  const top = benefits[0];
  const items = [
    {
      due: "Aaj",
      text: "Aadhaar aur bank account link status check karein",
      bg: "bg-brand-lime",
    },
    {
      due: "Is hafte",
      text: top
        ? `${top.name} ke liye documents collect karein`
        : "Top matched benefit ke documents taiyaar karein",
      bg: "bg-brand-cyan",
    },
    {
      due: "Is mahine",
      text: "Official portal ya HR par final claim submit karein",
      bg: "bg-brand-pink",
    },
  ];

  const reminderText = `HaqDaar Reminder: ${items
    .map((i) => `[${i.due}] ${i.text}`)
    .join(" | ")}`;

  return (
    <div className="rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-brand-indigo" />
          <h3 className="font-display text-xl uppercase tracking-wide">
            Action Timeline
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(reminderText)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-1 text-[11px] font-extrabold"
          >
            <MessageCircle className="h-3 w-3" />
            WhatsApp reminder
          </a>
          <button
            type="button"
            onClick={() =>
              downloadIcs(
                top ? `Claim ${top.name}` : "HaqDaar Claim Check",
                reminderText
              )
            }
            className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-offwhite px-3 py-1 text-[11px] font-extrabold hover:bg-brand-cyan"
          >
            <CalendarPlus className="h-3 w-3" />
            .ics
          </button>
        </div>
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.due}
            className="rounded-2xl border-2 border-brand-navy bg-brand-offwhite p-3"
          >
            <span
              className={`inline-block rounded-full border border-brand-navy px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${item.bg}`}
            >
              {item.due}
            </span>
            <p className="mt-1.5 text-xs font-bold leading-snug">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
