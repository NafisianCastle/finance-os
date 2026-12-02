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
  dataVersion: 0,
  bumpData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),
  openQuickAdd: (preset) => set({ quickAddOpen: true, quickAddPreset: preset ?? null }),
  closeQuickAdd: () => set({ quickAddOpen: false, quickAddPreset: null }),
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
}));
