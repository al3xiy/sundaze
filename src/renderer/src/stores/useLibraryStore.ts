import { create } from "zustand"
import type { Song } from "@shared/types"

type LibraryStatus = "idle" | "loading" | "ready" | "error"

interface LibraryState {
  songs: Song[]
  status: LibraryStatus
  error: string | null
  load: () => Promise<void>
}

export const useLibraryStore = create<LibraryState>((set) => ({
  songs: [],
  status: "idle",
  error: null,
  load: async () => {
    set({ status: "loading", error: null })
    try {
      const songs = await window.sundaze.library.list()
      set({ songs, status: "ready" })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      set({ status: "error", error: message })
    }
  },
}))
