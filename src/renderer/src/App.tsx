import { useEffect, useState } from "react"
import type { AppInfo } from "@shared/types"

import { LibraryView } from "@/components/library/LibraryView"
import { DropOverlay } from "@/components/layout/DropOverlay"
import { PlayerDock } from "@/components/layout/PlayerDock"
import { Sidebar } from "@/components/layout/Sidebar"
import { Toaster } from "@/components/layout/Toaster"
import { AddSongsDialog } from "@/components/playlists/AddSongsDialog"
import { PlaylistDialogs } from "@/components/playlists/PlaylistDialogs"
import { PlaylistView } from "@/components/playlists/PlaylistView"
import { useFileDrop } from "@/hooks/useFileDrop"
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts"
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
    <div className="relative flex h-full flex-col overflow-hidden bg-bone text-ink">
      {/* Ambient light — subtle, static, and purely decorative. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-[260px] -right-[120px] size-[620px] rounded-full bg-[radial-gradient(circle,rgba(242,199,132,0.22)_0%,rgba(242,199,132,0)_66%)]" />
        <div className="absolute -bottom-[280px] left-[6%] size-[560px] rounded-full bg-[radial-gradient(circle,rgba(190,206,184,0.22)_0%,rgba(190,206,184,0)_66%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.35)_0%,rgba(255,255,255,0)_28%)]" />
      </div>

      {/* Native window controls float above this draggable strip. */}
      <div
        aria-hidden="true"
        className="titlebar-drag absolute inset-x-0 top-0 z-50 h-[52px]"
      />

      <div className="relative z-10 flex min-h-0 flex-1">
        <Sidebar version={appInfo?.version} />
        <main className="relative flex min-w-0 flex-1 flex-col">
          <div className="scroll-area min-h-0 flex-1 overflow-y-auto">
            {view.type === "library" ? (
              <LibraryView />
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

      <PlaylistDialogs />
      <AddSongsDialog />
      <Toaster />
    </div>
  )
}

export default App
