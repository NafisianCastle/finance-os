"use client";

import { useAppStore } from "@/store/app-store";

/** Bump when the Help page's "What's new" list changes to show the dot again. */
export const WHATS_NEW_VERSION = "2026-12";

export const whatsNewKey = (userId: string | null) => `${userId ?? ""}:whatsNew:${WHATS_NEW_VERSION}`;

/** True until the user opens Help & tips for the current version of "What's new". */
export function useWhatsNewUnseen(): boolean {
  const userId = useAppStore((s) => s.userId);
  const seen = useAppStore((s) => !!s.flags[whatsNewKey(userId)]);
  return !!userId && !seen;
}
