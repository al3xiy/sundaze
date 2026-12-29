import { create } from "zustand"

export type AppView =
  | { type: "library" }
  | { type: "albums" }
  | { type: "album"; albumId: string }
  | { type: "favorites" }
  | { type: "playlist"; playlistId: number }
  | { type: "now-playing" }
  | { type: "settings" }

export type NonNowPlayingView = Exclude<AppView, { type: "now-playing" }>

export type PlaylistDialog =
  | { mode: "create"; addSongId?: number }
  | { mode: "rename"; playlistId: number }
  | { mode: "delete"; playlistId: number }

export interface ConfirmRequest {
  title: string
  description: string
  confirmLabel?: string
  onConfirm: () => Promise<void> | void
}

interface UiState {
  view: AppView
  /** The last non-now-playing view, used by the Now Playing screen's Back button. */
  returnView: NonNowPlayingView
  playlistDialog: PlaylistDialog | null
  addSongsPlaylistId: number | null
  confirmDialog: ConfirmRequest | null
  searchOpen: boolean
  setView: (view: AppView) => void
  openPlaylistDialog: (dialog: PlaylistDialog) => void
  closePlaylistDialog: () => void
  openAddSongs: (playlistId: number) => void
  closeAddSongs: () => void
  openConfirm: (request: ConfirmRequest) => void
  closeConfirm: () => void
  openSearch: () => void
  closeSearch: () => void
}

export const useUiStore = create<UiState>((set) => ({
  view: { type: "library" },
  returnView: { type: "library" },
  playlistDialog: null,
  addSongsPlaylistId: null,
  confirmDialog: null,
  searchOpen: false,
  setView: (view) =>
    set(view.type === "now-playing" ? { view } : { view, returnView: view }),
  openPlaylistDialog: (playlistDialog) => set({ playlistDialog }),
  closePlaylistDialog: () => set({ playlistDialog: null }),
  openAddSongs: (addSongsPlaylistId) => set({ addSongsPlaylistId }),
  closeAddSongs: () => set({ addSongsPlaylistId: null }),
  openConfirm: (confirmDialog) => set({ confirmDialog }),
  closeConfirm: () => set({ confirmDialog: null }),
  openSearch: () => set({ searchOpen: true }),
  closeSearch: () => set({ searchOpen: false }),
}))
