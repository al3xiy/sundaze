import { create } from "zustand"

export type AppView = { type: "library" }
// Playlist views are added alongside playlist support.

interface UiState {
  view: AppView
  setView: (view: AppView) => void
}

export const useUiStore = create<UiState>((set) => ({
  view: { type: "library" },
  setView: (view) => set({ view }),
}))
