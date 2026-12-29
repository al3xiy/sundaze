import { create } from "zustand"

export type AppView =
  | { type: "library" }
  | { type: "albums" }
  | { type: "album"; albumId: string }
  | { type: "playlist"; playlistId: number }
  | { type: "settings" }

export type PlaylistDialog =
  | { mode: "create"; addSongId?: number }
  | { mode: "rename"; playlistId: number }
  | { mode: "delete"; playlistId: number }

interface UiState {
  view: AppView
  playlistDialog: PlaylistDialog | null
  addSongsPlaylistId: number | null
  setView: (view: AppView) => void
  openPlaylistDialog: (dialog: PlaylistDialog) => void
  closePlaylistDialog: () => void
  openAddSongs: (playlistId: number) => void
  closeAddSongs: () => void
}

export const useUiStore = create<UiState>((set) => ({
  view: { type: "library" },
  playlistDialog: null,
  addSongsPlaylistId: null,
  setView: (view) => set({ view }),
  openPlaylistDialog: (playlistDialog) => set({ playlistDialog }),
  closePlaylistDialog: () => set({ playlistDialog: null }),
  openAddSongs: (addSongsPlaylistId) => set({ addSongsPlaylistId }),
  closeAddSongs: () => set({ addSongsPlaylistId: null }),
}))
