import { create } from "zustand"
import type { AddSongResult, Playlist, PlaylistDetail } from "@shared/types"

import { getErrorMessage } from "@/lib/format"
import { useToastStore } from "@/stores/useToastStore"

type LoadStatus = "idle" | "loading" | "ready" | "error"

interface PlaylistState {
  playlists: Playlist[]
  status: LoadStatus
  activePlaylist: PlaylistDetail | null
  activePlaylistId: number | null
  activeStatus: LoadStatus
  loadPlaylists: () => Promise<void>
  loadPlaylist: (playlistId: number) => Promise<void>
  clearActivePlaylist: () => void
  createPlaylist: (name: string) => Promise<Playlist>
  renamePlaylist: (playlistId: number, name: string) => Promise<void>
  deletePlaylist: (playlistId: number) => Promise<void>
  addSong: (playlistId: number, songId: number) => Promise<AddSongResult>
  removeSong: (playlistId: number, songId: number) => Promise<void>
  updateSongFavorite: (songId: number, favorite: boolean) => void
}

export const usePlaylistStore = create<PlaylistState>((set, get) => {
  const refreshLists = async (): Promise<Playlist[]> => {
    const playlists = await window.sundaze.playlists.list()
    set({ playlists, status: "ready" })
    return playlists
  }

  const refreshActive = async (playlistId: number): Promise<void> => {
    if (get().activePlaylistId !== playlistId) {
      return
    }
    const detail = await window.sundaze.playlists.get({ id: playlistId })
    if (get().activePlaylistId === playlistId) {
      set({ activePlaylist: detail, activeStatus: "ready" })
    }
  }

  return {
    playlists: [],
    status: "idle",
    activePlaylist: null,
    activePlaylistId: null,
    activeStatus: "idle",
    loadPlaylists: async () => {
      if (get().status === "idle") {
        set({ status: "loading" })
      }
      try {
        await refreshLists()
      } catch (error) {
        console.error(getErrorMessage(error))
        set({ status: "error" })
        useToastStore.getState().push("Couldn't load your playlists.", "error")
      }
    },
    loadPlaylist: async (playlistId) => {
      const current = get().activePlaylist
      const keepCurrent = current?.id === playlistId
      set({
        activePlaylistId: playlistId,
        activePlaylist: keepCurrent ? current : null,
        activeStatus: "loading",
      })
      try {
        const detail = await window.sundaze.playlists.get({ id: playlistId })
        if (get().activePlaylistId === playlistId) {
          set({ activePlaylist: detail, activeStatus: "ready" })
        }
      } catch (error) {
        console.error(getErrorMessage(error))
        if (get().activePlaylistId === playlistId) {
          set({ activePlaylist: null, activeStatus: "error" })
        }
        useToastStore.getState().push("Couldn't open that playlist.", "error")
      }
    },
    clearActivePlaylist: () => {
      set({
        activePlaylist: null,
        activePlaylistId: null,
        activeStatus: "idle",
      })
    },
    createPlaylist: async (name) => {
      const playlist = await window.sundaze.playlists.create({ name })
      await refreshLists()
      return playlist
    },
    renamePlaylist: async (playlistId, name) => {
      const updated = await window.sundaze.playlists.rename({
        id: playlistId,
        name,
      })
      await refreshLists()
      const active = get().activePlaylist
      if (active && active.id === playlistId) {
        set({ activePlaylist: { ...active, name: updated.name } })
      }
    },
    deletePlaylist: async (playlistId) => {
      await window.sundaze.playlists.remove({ id: playlistId })
      await refreshLists()
      if (get().activePlaylistId === playlistId) {
        set({
          activePlaylist: null,
          activePlaylistId: null,
          activeStatus: "idle",
        })
      }
    },
    addSong: async (playlistId, songId) => {
      const result = await window.sundaze.playlists.addSong({
        playlistId,
        songId,
      })
      if (result.added) {
        await Promise.all([refreshLists(), refreshActive(playlistId)])
      }
      return result
    },
    removeSong: async (playlistId, songId) => {
      await window.sundaze.playlists.removeSong({ playlistId, songId })
      await Promise.all([refreshLists(), refreshActive(playlistId)])
    },
    updateSongFavorite: (songId, favorite) => {
      const active = get().activePlaylist
      if (!active) {
        return
      }
      set({
        activePlaylist: {
          ...active,
          songs: active.songs.map((song) =>
            song.id === songId ? { ...song, favorite } : song
          ),
        },
      })
    },
  }
})
