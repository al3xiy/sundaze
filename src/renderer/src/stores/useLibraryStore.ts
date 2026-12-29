import { create } from "zustand"
import type { ImportResult, Song } from "@shared/types"

import { getErrorMessage, pluralize } from "@/lib/format"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useToastStore, type ToastTone } from "@/stores/useToastStore"

type LibraryStatus = "idle" | "loading" | "ready" | "error"
export type ImportKind = "files" | "folder" | "drop"

interface LibraryState {
  songs: Song[]
  status: LibraryStatus
  error: string | null
  importing: ImportKind | null
  load: () => Promise<void>
  addFiles: () => Promise<void>
  addFolder: () => Promise<void>
  importDropped: (files: readonly unknown[]) => Promise<void>
  removeSongs: (songIds: number[]) => Promise<number>
  setFavorite: (songId: number, favorite: boolean) => Promise<void>
  markMissing: (songId: number) => void
}

function describeImport(result: ImportResult): {
  message: string
  tone: ToastTone
} {
  const { added, skipped, ignored, failed } = result

  if (added === 0 && skipped === 0 && ignored === 0 && failed === 0) {
    return { message: "No MP3 files were found.", tone: "info" }
  }

  const parts: string[] = []
  if (added > 0) {
    parts.push(`Added ${added} ${pluralize(added, "song")}`)
  }
  if (skipped > 0) {
    parts.push(`${skipped} already in your library`)
  }
  if (ignored > 0) {
    parts.push(`${ignored} non-MP3 ${pluralize(ignored, "file")} ignored`)
  }
  if (failed > 0) {
    parts.push(`${failed} couldn't be read`)
  }

  const tone: ToastTone = added > 0 ? "success" : failed > 0 ? "error" : "info"
  return { message: parts.join(" · "), tone }
}

export const useLibraryStore = create<LibraryState>((set, get) => {
  const runImport = async (
    kind: ImportKind,
    action: () => Promise<ImportResult | null>
  ) => {
    if (get().importing) {
      return
    }

    set({ importing: kind })
    try {
      const result = await action()

      if (!result) {
        return
      }

      if (result.added > 0) {
        await get().load()
      }

      const { message, tone } = describeImport(result)
      useToastStore.getState().push(message, tone)
    } catch (error) {
      useToastStore.getState().push(getErrorMessage(error), "error")
    } finally {
      set({ importing: null })
    }
  }

  return {
    songs: [],
    status: "idle",
    error: null,
    importing: null,
    load: async () => {
      if (get().status === "idle") {
        set({ status: "loading" })
      }
      try {
        const songs = await window.sundaze.library.list()
        set({ songs, status: "ready", error: null })
      } catch (error) {
        const message = getErrorMessage(error)
        set({ status: "error", error: message })
        useToastStore.getState().push("Couldn't load your library.", "error")
      }
    },
    addFiles: () => runImport("files", () => window.sundaze.library.addFiles()),
    addFolder: () =>
      runImport("folder", () => window.sundaze.library.addFolder()),
    importDropped: (files) =>
      runImport("drop", () => window.sundaze.library.importDropped(files)),
    removeSongs: async (songIds) => {
      const uniqueIds = [...new Set(songIds)]
      if (uniqueIds.length === 0) {
        return 0
      }
      const { removed } = await window.sundaze.library.remove({
        songIds: uniqueIds,
      })
      await get().load()
      const playlistStore = usePlaylistStore.getState()
      await playlistStore.loadPlaylists()
      if (playlistStore.activePlaylistId !== null) {
        await usePlaylistStore
          .getState()
          .loadPlaylist(playlistStore.activePlaylistId)
      }
      return removed
    },
    setFavorite: async (songId, favorite) => {
      try {
        const result = await window.sundaze.library.setFavorite({
          songId,
          favorite,
        })
        set((state) => ({
          songs: state.songs.map((song) =>
            song.id === songId ? { ...song, favorite: result.favorite } : song
          ),
        }))
        usePlaylistStore.getState().updateSongFavorite(songId, result.favorite)
      } catch (error) {
        useToastStore.getState().push(getErrorMessage(error), "error")
      }
    },
    markMissing: (songId) => {
      set((state) => ({
        songs: state.songs.map((song) =>
          song.id === songId ? { ...song, missing: true } : song
        ),
      }))
    },
  }
})
