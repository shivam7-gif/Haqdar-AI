"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { matchBenefits } from "@/lib/matcher";
import {
  Benefit,
  ClaimGuide,
  MatchSummary,
  Profile,
} from "@/lib/types";

export type ClaimStatus =
  | "Started"
  | "Documents ready"
  | "Applied"
  | "Received";

export type FamilyMemberKey = "self" | "spouse" | "parents";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface ClaimRecord {
  benefitId: string;
  name: string;
  category: "govt" | "private";
  est_value_inr: number;
  status: ClaimStatus;
  updatedAt: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  actionLabel?: string;
  actionHref?: string;
}

export interface RecentScanItem {
  id: string;
  timestamp: string;
  summary: string;
  cashTotal: number;
  coverTotal: number;
  profile: Profile;
  transcriptHistory: string[];
}

export interface NotificationItem {
  id: string;
  text: string;
  time: string;
  read: boolean;
}

export interface FamilySlot {
  profile: Profile | null;
  matchSummary: MatchSummary | null;
  chatMessages: ChatMessage[];
  transcriptHistory: string[];
}

const EMPTY_FAMILY_SLOT: FamilySlot = {
  profile: null,
  matchSummary: null,
  chatMessages: [],
  transcriptHistory: [],
};

interface HaqDaarStore {
  // Active profile & workspace
  profile: Profile | null;
  transcriptHistory: string[];
  chatMessages: ChatMessage[];
  matchSummary: MatchSummary | null;
  followupDone: boolean;

  // Family profiles
  activeFamilyMember: FamilyMemberKey;
  familyProfiles: Record<FamilyMemberKey, FamilySlot>;

  // Sidebar & user prefs
  sidebarCollapsed: boolean;
  userName: string;
  muted: boolean;
  language: "hinglish" | "english";
  ttsSpeed: number;

  // Claims, docs, cache, history, compare, notifications
  claims: ClaimRecord[];
  docProgress: Record<string, string[]>;
  ownedDocs: string[];
  claimCache: Record<string, ClaimGuide>;
  recentScans: RecentScanItem[];
  notifications: NotificationItem[];
  compareIds: string[];
  toasts: ToastItem[];

  setProfileAndMatch: (profile: Profile) => MatchSummary;
  addTranscript: (text: string) => void;
  addChatMessage: (role: "user" | "assistant", text: string) => void;
  setFollowupDone: (done: boolean) => void;
  switchFamilyMember: (member: FamilyMemberKey) => void;

  setSidebarCollapsed: (collapsed: boolean) => void;
  setUserName: (name: string) => void;
  setMuted: (muted: boolean) => void;
  setLanguage: (lang: "hinglish" | "english") => void;
  setTtsSpeed: (speed: number) => void;

  upsertClaimStatus: (
    benefit: Pick<Benefit, "id" | "name" | "category" | "est_value_inr">,
    status: ClaimStatus
  ) => void;
  deleteClaim: (benefitId: string) => void;
  toggleDoc: (benefitId: string, doc: string) => void;
  toggleOwnedDoc: (doc: string) => void;
  cacheClaimGuide: (cacheKey: string, guide: ClaimGuide) => void;

  saveRecentScan: (
    profile: Profile,
    summary: MatchSummary,
    transcripts: string[]
  ) => void;
  restoreRecentScan: (scanId: string) => void;
  clearRecentScans: () => void;

  addNotification: (text: string) => void;
  markNotificationsRead: () => void;
  toggleCompareId: (id: string) => void;
  clearCompare: () => void;

  addToast: (
    message: string,
    type?: "info" | "success" | "warning" | "error",
    action?: { label: string; href: string }
  ) => void;
  dismissToast: (id: string) => void;
  resetConversation: () => void;
  deleteAllData: () => void;
}

export const useHaqDaarStore = create<HaqDaarStore>()(
  persist(
    (set, get) => ({
      profile: null,
      transcriptHistory: [],
      chatMessages: [],
      matchSummary: null,
      followupDone: false,

      activeFamilyMember: "self",
      familyProfiles: {
        self: { ...EMPTY_FAMILY_SLOT },
        spouse: { ...EMPTY_FAMILY_SLOT },
        parents: { ...EMPTY_FAMILY_SLOT },
      },

      sidebarCollapsed: false,
      userName: "Guest",
      muted: true,
      language: "hinglish",
      ttsSpeed: 1.0,

      claims: [],
      docProgress: {},
      ownedDocs: [],
      claimCache: {},
      recentScans: [],
      notifications: [],
      compareIds: [],
      toasts: [],

      setProfileAndMatch: (profile) => {
        const summary = matchBenefits(profile);
        set((state) => ({
          profile,
          matchSummary: summary,
          familyProfiles: {
            ...state.familyProfiles,
            [state.activeFamilyMember]: {
              ...state.familyProfiles[state.activeFamilyMember],
              profile,
              matchSummary: summary,
            },
          },
        }));
        return summary;
      },

      addTranscript: (text) =>
        set((state) => {
          const next = [...state.transcriptHistory, text];
          return {
            transcriptHistory: next,
            familyProfiles: {
              ...state.familyProfiles,
              [state.activeFamilyMember]: {
                ...state.familyProfiles[state.activeFamilyMember],
                transcriptHistory: next,
              },
            },
          };
        }),

      addChatMessage: (role, text) =>
        set((state) => {
          const next = [
            ...state.chatMessages,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              role,
              text,
              timestamp: new Date().toISOString(),
            },
          ];
          return {
            chatMessages: next,
            familyProfiles: {
              ...state.familyProfiles,
              [state.activeFamilyMember]: {
                ...state.familyProfiles[state.activeFamilyMember],
                chatMessages: next,
              },
            },
          };
        }),

      setFollowupDone: (done) => set({ followupDone: done }),

      switchFamilyMember: (member) =>
        set((state) => {
          const slot = state.familyProfiles[member] ?? EMPTY_FAMILY_SLOT;
          return {
            activeFamilyMember: member,
            profile: slot.profile,
            matchSummary: slot.matchSummary,
            chatMessages: slot.chatMessages,
            transcriptHistory: slot.transcriptHistory,
            followupDone: false,
          };
        }),

      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setUserName: (userName) => set({ userName }),
      setMuted: (muted) => set({ muted }),
      setLanguage: (language) => set({ language }),
      setTtsSpeed: (ttsSpeed) => set({ ttsSpeed }),

      upsertClaimStatus: (benefit, status) =>
        set((state) => {
          const existing = state.claims.find(
            (c) => c.benefitId === benefit.id
          );
          const now = new Date().toISOString();
          if (existing) {
            return {
              claims: state.claims.map((c) =>
                c.benefitId === benefit.id
                  ? { ...c, status, updatedAt: now }
                  : c
              ),
            };
          }
          return {
            claims: [
              ...state.claims,
              {
                benefitId: benefit.id,
                name: benefit.name,
                category: benefit.category,
                est_value_inr: benefit.est_value_inr,
                status,
                updatedAt: now,
              },
            ],
          };
        }),

      deleteClaim: (benefitId) =>
        set((state) => ({
          claims: state.claims.filter((c) => c.benefitId !== benefitId),
        })),

      toggleDoc: (benefitId, doc) =>
        set((state) => {
          const current = state.docProgress[benefitId] ?? [];
          const exists = current.includes(doc);
          const next = exists
            ? current.filter((d) => d !== doc)
            : [...current, doc];
          return {
            docProgress: {
              ...state.docProgress,
              [benefitId]: next,
            },
          };
        }),

      toggleOwnedDoc: (doc) =>
        set((state) => {
          const exists = state.ownedDocs.includes(doc);
          return {
            ownedDocs: exists
              ? state.ownedDocs.filter((d) => d !== doc)
              : [...state.ownedDocs, doc],
          };
        }),

      cacheClaimGuide: (cacheKey, guide) =>
        set((state) => ({
          claimCache: {
            ...state.claimCache,
            [cacheKey]: guide,
          },
        })),

      saveRecentScan: (profile, summary, transcripts) =>
        set((state) => {
          const allMatched = [...summary.matched, ...summary.maybe];
          const cashTotal = summary.matched
            .filter((b) => b.type !== "cover")
            .reduce((s, b) => s + b.est_value_inr, 0);
          const coverTotal = summary.matched
            .filter((b) => b.type === "cover")
            .reduce((s, b) => s + b.est_value_inr, 0);

          const labelParts = [
            profile.city,
            profile.occupation || profile.employer_type,
          ].filter(Boolean);
          const summaryLabel =
            labelParts.length > 0
              ? labelParts.join(" • ")
              : `${allMatched.length} benefits matched`;

          const item: RecentScanItem = {
            id: `${Date.now()}`,
            timestamp: new Date().toISOString(),
            summary: summaryLabel,
            cashTotal,
            coverTotal,
            profile,
            transcriptHistory: transcripts,
          };

          const deduped = state.recentScans.filter(
            (r) => r.summary !== item.summary
          );
          return {
            recentScans: [item, ...deduped].slice(0, 5),
          };
        }),

      restoreRecentScan: (scanId) =>
        set((state) => {
          const found = state.recentScans.find((r) => r.id === scanId);
          if (!found) return state;
          const summary = matchBenefits(found.profile);
          return {
            profile: found.profile,
            matchSummary: summary,
            transcriptHistory: found.transcriptHistory,
            familyProfiles: {
              ...state.familyProfiles,
              [state.activeFamilyMember]: {
                ...state.familyProfiles[state.activeFamilyMember],
                profile: found.profile,
                matchSummary: summary,
                transcriptHistory: found.transcriptHistory,
              },
            },
          };
        }),

      clearRecentScans: () => set({ recentScans: [] }),

      addNotification: (text) =>
        set((state) => ({
          notifications: [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              text,
              time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              read: false,
            },
            ...state.notifications,
          ].slice(0, 10),
        })),

      markNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      toggleCompareId: (id) =>
        set((state) => {
          if (state.compareIds.includes(id)) {
            return { compareIds: state.compareIds.filter((c) => c !== id) };
          }
          if (state.compareIds.length >= 3) {
            return state;
          }
          return { compareIds: [...state.compareIds, id] };
        }),

      clearCompare: () => set({ compareIds: [] }),

      addToast: (message, type = "info", action) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => ({
          toasts: [
            ...state.toasts.slice(-2),
            {
              id,
              message,
              type,
              actionLabel: action?.label,
              actionHref: action?.href,
            },
          ],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 4500);
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      resetConversation: () =>
        set((state) => ({
          profile: null,
          transcriptHistory: [],
          chatMessages: [],
          matchSummary: null,
          followupDone: false,
          compareIds: [],
          familyProfiles: {
            ...state.familyProfiles,
            [state.activeFamilyMember]: { ...EMPTY_FAMILY_SLOT },
          },
        })),

      deleteAllData: () =>
        set({
          profile: null,
          transcriptHistory: [],
          chatMessages: [],
          matchSummary: null,
          followupDone: false,
          activeFamilyMember: "self",
          familyProfiles: {
            self: { ...EMPTY_FAMILY_SLOT },
            spouse: { ...EMPTY_FAMILY_SLOT },
            parents: { ...EMPTY_FAMILY_SLOT },
          },
          claims: [],
          docProgress: {},
          ownedDocs: [],
          claimCache: {},
          recentScans: [],
          notifications: [],
          compareIds: [],
        }),
    }),
    {
      name: "haqdaar-store-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        profile: state.profile,
        transcriptHistory: state.transcriptHistory,
        chatMessages: state.chatMessages,
        matchSummary: state.matchSummary,
        followupDone: state.followupDone,
        activeFamilyMember: state.activeFamilyMember,
        familyProfiles: state.familyProfiles,
        sidebarCollapsed: state.sidebarCollapsed,
        userName: state.userName,
        muted: state.muted,
        language: state.language,
        ttsSpeed: state.ttsSpeed,
        claims: state.claims,
        docProgress: state.docProgress,
        ownedDocs: state.ownedDocs,
        claimCache: state.claimCache,
        recentScans: state.recentScans,
        notifications: state.notifications,
      }),
    }
  )
);

export function getProfileCacheKey(
  benefitId: string,
  profile: Profile | null
): string {
  if (!profile) return `${benefitId}:anon`;
  return `${benefitId}:${profile.city ?? ""}:${profile.employer_type ?? ""}:${
    profile.marital_status ?? ""
  }:${profile.approx_monthly_income ?? ""}`;
}
