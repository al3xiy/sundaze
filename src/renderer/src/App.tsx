import { useEffect, useState } from "react"
import type { AppInfo } from "@shared/types"

import { AlbumView } from "@/components/albums/AlbumView"
import { AlbumsView } from "@/components/albums/AlbumsView"
import { FavoritesView } from "@/components/favorites/FavoritesView"
import { LibraryView } from "@/components/library/LibraryView"
import { DropOverlay } from "@/components/layout/DropOverlay"
import { PlayerDock } from "@/components/layout/PlayerDock"
import { Sidebar } from "@/components/layout/Sidebar"
import { Toaster } from "@/components/layout/Toaster"
import { TopNavbar } from "@/components/layout/TopNavbar"
import { NowPlayingView } from "@/components/player/NowPlayingView"
import { AddSongsDialog } from "@/components/playlists/AddSongsDialog"
import { PlaylistDialogs } from "@/components/playlists/PlaylistDialogs"
import { PlaylistView } from "@/components/playlists/PlaylistView"
import { SearchDialog } from "@/components/search/SearchDialog"
import { SettingsView } from "@/components/settings/SettingsView"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useFileDrop } from "@/hooks/useFileDrop"
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts"
import { useThemeScheduler } from "@/hooks/useThemeScheduler"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useUiStore } from "@/stores/useUiStore"

export function App() {
  const view = useUiStore((state) => state.view)
  const loadLibrary = useLibraryStore((state) => state.load)
  const importing = useLibraryStore((state) => state.importing)
  const loadPlaylists = usePlaylistStore((state) => state.loadPlaylists)
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null)
  const isDraggingFiles = useFileDrop()

  useKeyboardShortcuts()
  useThemeScheduler()

  useEffect(() => {
    let cancelled = false

    void window.sundaze
      .getAppInfo()
      .then((info) => {
        if (!cancelled) {
          setAppInfo(info)
        }
      })
      .catch(() => {
        // The fallback version label keeps the shell usable if the bridge is unavailable.
      })

    void loadLibrary()
    void loadPlaylists()

    return () => {
      cancelled = true
    }
  }, [loadLibrary, loadPlaylists])

  // Re-check files and playlists whenever the window regains focus, so missing
  // files and external changes are reflected without a restart.
  useEffect(() => {
    const handleFocus = () => {
      void useLibraryStore.getState().load()
      void usePlaylistStore.getState().loadPlaylists()
      const currentView = useUiStore.getState().view
      if (currentView.type === "playlist") {
        void usePlaylistStore.getState().loadPlaylist(currentView.playlistId)
      }
    }

    window.addEventListener("focus", handleFocus)
    return () => window.removeEventListener("focus", handleFocus)
  }, [])

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-background text-ink">
      {/* Ambient light — recalculated from the active theme's colors. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="ambient-accent absolute -top-[260px] -right-[120px] size-[620px] rounded-full" />
        <div className="ambient-secondary absolute -bottom-[280px] left-[6%] size-[560px] rounded-full" />
        <div className="ambient-top absolute inset-0" />
      </div>

      <TopNavbar />

      <div className="relative z-10 flex min-h-0 flex-1">
        <Sidebar version={appInfo?.version} />
        <main className="relative flex min-w-0 flex-1 flex-col">
          <div className="scroll-area min-h-0 flex-1 overflow-y-auto">
            {view.type === "library" ? (
              <LibraryView />
            ) : view.type === "albums" ? (
              <AlbumsView />
            ) : view.type === "album" ? (
              <AlbumView key={view.albumId} albumId={view.albumId} />
            ) : view.type === "favorites" ? (
              <FavoritesView />
            ) : view.type === "now-playing" ? (
              <NowPlayingView />
            ) : view.type === "settings" ? (
              <SettingsView />
            ) : (
              <PlaylistView
                key={view.playlistId}
                playlistId={view.playlistId}
              />
            )}
          </div>
        </main>
      </div>

      <PlayerDock />

      {isDraggingFiles || importing === "drop" ? (
        <DropOverlay importing={importing === "drop"} />
      ) : null}

      <SearchDialog />
      <PlaylistDialogs />
      <AddSongsDialog />
      <ConfirmDialog />
      <Toaster />
    </div>
  )
}

export default App
