import { useMemo } from "react"
import {
  RiAddLine,
  RiAlbumLine,
  RiHeartFill,
  RiHeartLine,
  RiMusicLine,
  RiPlayListLine,
  RiSettings3Line,
} from "@remixicon/react"

import { buildAlbums } from "@/lib/albums"
import { cn } from "@/lib/utils"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useUiStore } from "@/stores/useUiStore"

interface SidebarProps {
  version?: string
}

const ACTIVE_ITEM =
  "bg-card/80 text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06),0_10px_28px_-18px_rgba(0,0,0,0.35)]"
const INACTIVE_ITEM = "text-muted-ink hover:bg-card/50 hover:text-ink"

export function Sidebar({ version }: SidebarProps) {
  const view = useUiStore((state) => state.view)
  const setView = useUiStore((state) => state.setView)
  const openPlaylistDialog = useUiStore((state) => state.openPlaylistDialog)
  const songs = useLibraryStore((state) => state.songs)
  const playlists = usePlaylistStore((state) => state.playlists)
  const trackCount = songs.length
  const albumCount = useMemo(() => buildAlbums(songs).length, [songs])
  const favoriteCount = useMemo(
    () => songs.filter((song) => song.favorite).length,
    [songs]
  )

  const isLibrary = view.type === "library"
  const isAlbums = view.type === "albums" || view.type === "album"
  const isFavorites = view.type === "favorites"
  const isSettings = view.type === "settings"

  return (
    <aside className="relative z-10 flex w-[260px] shrink-0 flex-col border-r border-line px-5 pt-7 pb-5">
      <nav className="mt-0" aria-label="Collection">
        <p className="px-4 text-[10px] font-medium tracking-[0.26em] text-faint uppercase">
          Collection
        </p>
        <div className="mt-3 space-y-0.5">
          <button
            type="button"
            onClick={() => setView({ type: "library" })}
            aria-current={isLibrary ? "page" : undefined}
            className={cn(
              "group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[14px] transition-all duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isLibrary ? ACTIVE_ITEM : INACTIVE_ITEM
            )}
          >
            <RiMusicLine
              className={cn(
                "size-[18px] transition-colors duration-300",
                isLibrary ? "text-ink" : "text-muted-ink group-hover:text-ink"
              )}
            />
            <span className="font-light tracking-[0.01em]">Library</span>
            <span
              className={cn(
                "ml-auto text-[11px] font-light tabular-nums transition-colors duration-300",
                isLibrary ? "text-muted-ink" : "text-faint"
              )}
            >
              {trackCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setView({ type: "albums" })}
            aria-current={isAlbums ? "page" : undefined}
            className={cn(
              "group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[14px] transition-all duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isAlbums ? ACTIVE_ITEM : INACTIVE_ITEM
            )}
          >
            <RiAlbumLine
              className={cn(
                "size-[18px] transition-colors duration-300",
                isAlbums ? "text-ink" : "text-muted-ink group-hover:text-ink"
              )}
            />
            <span className="font-light tracking-[0.01em]">Albums</span>
            <span
              className={cn(
                "ml-auto text-[11px] font-light tabular-nums transition-colors duration-300",
                isAlbums ? "text-muted-ink" : "text-faint"
              )}
            >
              {albumCount}
            </span>
          </button>
        </div>
      </nav>

      <div className="mt-9 flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between pr-1.5 pl-4">
          <p className="text-[10px] font-medium tracking-[0.26em] text-faint uppercase">
            Playlists
          </p>
          <button
            type="button"
            onClick={() => openPlaylistDialog({ mode: "create" })}
            aria-label="New playlist"
            title="New playlist"
            className="inline-flex size-6 items-center justify-center rounded-full text-faint transition-all duration-300 ease-silk outline-none hover:bg-card/70 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RiAddLine className="size-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setView({ type: "favorites" })}
          aria-current={isFavorites ? "page" : undefined}
          className={cn(
            "group mt-3 flex w-full shrink-0 items-center gap-3 rounded-2xl px-4 py-2.5 text-left text-[13.5px] transition-all duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isFavorites ? ACTIVE_ITEM : INACTIVE_ITEM
          )}
        >
          {favoriteCount > 0 ? (
            <RiHeartFill
              className={cn(
                "size-[16px] shrink-0 transition-colors duration-300",
                isFavorites ? "text-ink" : "text-sun"
              )}
            />
          ) : (
            <RiHeartLine
              className={cn(
                "size-[16px] shrink-0 transition-colors duration-300",
                isFavorites ? "text-ink" : "text-faint group-hover:text-ink"
              )}
            />
          )}
          <span className="min-w-0 flex-1 truncate font-light tracking-[0.01em]">
            Favourites
          </span>
          <span className="text-[10.5px] font-light text-faint tabular-nums">
            {favoriteCount}
          </span>
        </button>

        {playlists.length === 0 ? (
          <p className="mt-3 max-w-[170px] px-4 text-[13px] leading-relaxed font-light text-faint">
            Your playlists will gather here.
          </p>
        ) : (
          <div
            className="scroll-area mt-1.5 min-h-0 flex-1 space-y-0.5 overflow-y-auto pr-0.5"
            aria-label="Playlists"
          >
            {playlists.map((playlist) => {
              const isActive =
                view.type === "playlist" && view.playlistId === playlist.id
              return (
                <button
                  key={playlist.id}
                  type="button"
                  onClick={() =>
                    setView({ type: "playlist", playlistId: playlist.id })
                  }
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left text-[13.5px] transition-all duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive ? ACTIVE_ITEM : INACTIVE_ITEM
                  )}
                >
                  <RiPlayListLine
                    className={cn(
                      "size-[16px] shrink-0 transition-colors duration-300",
                      isActive ? "text-ink" : "text-faint group-hover:text-ink"
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate font-light tracking-[0.01em]">
                    {playlist.name}
                  </span>
                  <span className="text-[10.5px] font-light text-faint tabular-nums">
                    {playlist.songCount}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-3 shrink-0 px-0.5">
        <button
          type="button"
          onClick={() => setView({ type: "settings" })}
          aria-current={isSettings ? "page" : undefined}
          className={cn(
            "group flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[13.5px] transition-all duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isSettings ? ACTIVE_ITEM : INACTIVE_ITEM
          )}
        >
          <RiSettings3Line
            className={cn(
              "size-[17px] transition-colors duration-300",
              isSettings ? "text-ink" : "text-muted-ink group-hover:text-ink"
            )}
          />
          <span className="font-light tracking-[0.01em]">Settings</span>
        </button>
      </div>

      <div className="mt-3 shrink-0 px-3">
        <div className="h-px bg-line" />
        <div className="mt-4 flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-2 font-light tracking-[0.02em] text-muted-ink">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-sage opacity-35" />
              <span className="relative inline-flex size-1.5 rounded-full bg-sage" />
            </span>
            On this device
          </span>
          <span className="font-light tracking-[0.06em] text-faint tabular-nums">
            v{version ?? "1.3.0"}
          </span>
        </div>
      </div>
    </aside>
  )
}
