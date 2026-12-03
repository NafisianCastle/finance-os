import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SmsTemplateOverrides } from "@/application/sms-import";

export type HomeBlockId = "month" | "accounts" | "recent" | "spending" | "upcoming" | "budgets" | "health";
export const DEFAULT_HOME_ORDER: HomeBlockId[] = ["month", "accounts", "upcoming", "recent", "budgets", "spending", "health"];

interface AppState {
  userId: string | null;
  lastSyncedAt: string | null;
  pendingSyncCount: number;
  isSyncing: boolean;
  hasHydrated: boolean;
  hideAmounts: boolean;
  /** Home screen blocks: display order and which are hidden. Per device. */
  homeLayout: { order: HomeBlockId[]; hidden: HomeBlockId[] };
  setHomeLayout: (layout: { order: HomeBlockId[]; hidden: HomeBlockId[] }) => void;
  /** User edits to the SMS import templates (pattern override or switched off). Per device. */
  smsTemplates: SmsTemplateOverrides;
  setSmsTemplate: (id: string, value: { pattern?: string; disabled?: boolean } | null) => void;
  /** Digit system for amounts and dates: follow the language ("auto") or force Latin/Bangla digits. */
  digitStyle: "auto" | "latn" | "beng";
  setDigitStyle: (style: "auto" | "latn" | "beng") => void;
  /** Browser connectivity (not persisted). */
  isOnline: boolean;
  /** Last sync failure reason, cleared by the next successful cycle (not persisted). */
  lastSyncError: string | null;
  lastSyncAttemptAt: string | null;
  setIsOnline: (online: boolean) => void;
  setSyncResult: (error: string | null) => void;
  groupId: string | null;
  /** Last user whose onboarding was verified locally; lets later cold starts skip the Dexie check. */
  onboardedUserId: string | null;
  setUserId: (id: string | null) => void;
  setLastSyncedAt: (at: string | null) => void;
  setPendingSyncCount: (n: number) => void;
  setIsSyncing: (syncing: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
  toggleHideAmounts: () => void;
  setGroupId: (groupId: string | null) => void;
  /** Per-device UI flags (tour seen, checklist hidden, hint seen, ...). Never synced. */
  flags: Record<string, string | boolean>;
  setFlag: (key: string, value: string | boolean | null) => void;
  setOnboardedUserId: (id: string | null) => void;
  /** Forget per-account sync state (group + pull checkpoint) — call on logout/reset. */
  clearSyncState: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      userId: null,
      lastSyncedAt: null,
      pendingSyncCount: 0,
      isSyncing: false,
      hasHydrated: false,
      hideAmounts: false,
      homeLayout: { order: DEFAULT_HOME_ORDER, hidden: [] },
      setHomeLayout: (homeLayout) => set({ homeLayout }),
      smsTemplates: {},
      setSmsTemplate: (id, value) =>
        set((s) => {
          const smsTemplates = { ...s.smsTemplates };
          if (value === null) delete smsTemplates[id];
          else smsTemplates[id] = value;
          return { smsTemplates };
        }),
      digitStyle: "auto",
      setDigitStyle: (digitStyle) => set({ digitStyle }),
      isOnline: true,
      lastSyncError: null,
      lastSyncAttemptAt: null,
      setIsOnline: (isOnline) => set({ isOnline }),
      setSyncResult: (lastSyncError) => set({ lastSyncError, lastSyncAttemptAt: new Date().toISOString() }),
      groupId: null,
      onboardedUserId: null,
      flags: {},
      setFlag: (key, value) =>
        set((s) => {
          const flags = { ...s.flags };
          if (value === null) delete flags[key];
          else flags[key] = value;
          return { flags };
        }),
      setUserId: (userId) => set({ userId }),
      setLastSyncedAt: (lastSyncedAt) => set({ lastSyncedAt }),
      setPendingSyncCount: (pendingSyncCount) => set({ pendingSyncCount }),
      setIsSyncing: (isSyncing) => set({ isSyncing }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      toggleHideAmounts: () => set((s) => ({ hideAmounts: !s.hideAmounts })),
      setGroupId: (groupId) => set({ groupId }),
      setOnboardedUserId: (onboardedUserId) => set({ onboardedUserId }),
      clearSyncState: () => set({ groupId: null, lastSyncedAt: null, onboardedUserId: null }),
    }),
    {
      name: "finance-os-app",
      partialize: (s) => ({
        userId: s.userId,
        lastSyncedAt: s.lastSyncedAt,
        hideAmounts: s.hideAmounts,
        groupId: s.groupId,
        onboardedUserId: s.onboardedUserId,
        flags: s.flags,
        digitStyle: s.digitStyle,
        smsTemplates: s.smsTemplates,
        homeLayout: s.homeLayout,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    }
  )
);

/** Local-only demo user when Supabase is not configured */
export const LOCAL_USER_ID = "local-user";
