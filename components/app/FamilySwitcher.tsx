"use client";

import { Users } from "lucide-react";
import { FamilyMemberKey, useHaqDaarStore } from "@/lib/store";

const MEMBERS: Array<{ key: FamilyMemberKey; label: string }> = [
  { key: "self", label: "Mere liye" },
  { key: "spouse", label: "Patni / Spouse" },
  { key: "parents", label: "Maa-Baap" },
];

export function FamilySwitcher() {
  const { activeFamilyMember, switchFamilyMember, addToast } = useHaqDaarStore();

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Users className="h-4 w-4 text-brand-offwhite/80 mr-1" />
      {MEMBERS.map((m) => {
        const active = activeFamilyMember === m.key;
        return (
          <button
            key={m.key}
            type="button"
            onClick={() => {
              switchFamilyMember(m.key);
              addToast(`Switched profile: ${m.label}`, "info");
            }}
            className={`rounded-full border-2 border-brand-navy px-3 py-1 text-xs font-extrabold transition ${
              active
                ? "bg-brand-lime text-brand-navy shadow-[2px_2px_0_#1A1550]"
                : "bg-white text-brand-navy hover:bg-brand-cyan"
            }`}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
