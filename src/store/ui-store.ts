import { create } from "zustand";

export interface QuickAddPreset {
  type?: "expense" | "income" | "transfer";
  amount?: string;
  categoryId?: string;
  accountId?: string;
  note?: string;
  tags?: string[];
}

interface UiState {
  quickAddOpen: boolean;
  quickAddPreset: QuickAddPreset | null;
  paletteOpen: boolean;
  /** True while the intro tour is showing. */
  tourOpen: boolean;
  startTour: () => void;
  endTour: () => void;
  /** Bumped after data changes made outside a page (quick add, undo) so pages can reload. */
  dataVersion: number;
  bumpData: () => void;
  openQuickAdd: (preset?: QuickAddPreset) => void;
  closeQuickAdd: () => void;
  setPaletteOpen: (open: boolean) => void;
}

/** Transient UI state (never persisted). */
export const useUiStore = create<UiState>()((set) => ({
  quickAddOpen: false,
  quickAddPreset: null,
  paletteOpen: false,
  tourOpen: false,
  startTour: () => set({ tourOpen: true, paletteOpen: false }),
  endTour: () => set({ tourOpen: false }),
  dataVersion: 0,
  bumpData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),
  openQuickAdd: (preset) => set({ quickAddOpen: true, quickAddPreset: preset ?? null }),
  closeQuickAdd: () => set({ quickAddOpen: false, quickAddPreset: null }),
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
}));
