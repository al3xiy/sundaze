import { RiAddLine, RiMusicLine, RiPlayListLine } from "@remixicon/react"

import { SunMark } from "@/components/brand/SunMark"
import { cn } from "@/lib/utils"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useUiStore } from "@/stores/useUiStore"

interface SidebarProps {
  version?: string
}

export function Sidebar({ version }: SidebarProps) {
  const view = useUiStore((state) => state.view)
  const setView = useUiStore((state) => state.setView)
  const openPlaylistDialog = useUiStore((state) => state.openPlaylistDialog)
  const trackCount = useLibraryStore((state) => state.songs.length)
  const playlists = usePlaylistStore((state) => state.playlists)
  const isLibrary = view.type === "library"

  return (
    <aside className="relative z-10 flex w-[260px] shrink-0 flex-col border-r border-line px-5 pt-[62px] pb-5">
      <div className="flex items-center gap-3 px-3 select-none">
        <SunMark />
        <span className="font-display text-[23px] leading-none font-light tracking-[-0.025em] text-ink">
          Sundaze
        </span>
      </div>

      <nav className="mt-14" aria-label="Collection">
        <p className="px-4 text-[10px] font-medium tracking-[0.26em] text-faint uppercase">
          Collection
        </p>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setView({ type: "library" })}
            aria-current={isLibrary ? "page" : undefined}
            className={cn(
              "group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[14px] transition-all duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isLibrary
                ? "bg-white/80 text-ink shadow-[0_1px_2px_rgba(23,22,20,0.04),0_10px_28px_-18px_rgba(23,22,20,0.22)]"
                : "text-muted-ink hover:bg-white/50 hover:text-ink"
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
        </div>
      </nav>

      <div className="mt-10 flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between pr-1.5 pl-4">
          <p className="text-[10px] font-medium tracking-[0.26em] text-faint uppercase">
            Playlists
          </p>
          <button
            type="button"
            onClick={() => openPlaylistDialog({ mode: "create" })}
            aria-label="New playlist"
            title="New playlist"
            className="inline-flex size-6 items-center justify-center rounded-full text-faint transition-all duration-300 ease-silk outline-none hover:bg-white/70 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RiAddLine className="size-3.5" />
          </button>
        </div>

        {playlists.length === 0 ? (
          <p className="mt-4 max-w-[170px] px-4 text-[13px] leading-relaxed font-light text-faint">
            Your playlists will gather here.
          </p>
        ) : (
          <div
            className="scroll-area mt-2.5 min-h-0 flex-1 space-y-0.5 overflow-y-auto pr-0.5"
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
                    isActive
                      ? "bg-white/80 text-ink shadow-[0_1px_2px_rgba(23,22,20,0.04),0_10px_28px_-18px_rgba(23,22,20,0.22)]"
                      : "text-muted-ink hover:bg-white/50 hover:text-ink"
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

      <div className="mt-4 shrink-0 px-3">
        <div className="h-px bg-line" />
        <div className="mt-5 flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-2 font-light tracking-[0.02em] text-muted-ink">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-sage opacity-35" />
              <span className="relative inline-flex size-1.5 rounded-full bg-sage" />
            </span>
            On this device
          </span>
          <span className="font-light tracking-[0.06em] text-faint tabular-nums">
            v{version ?? "0.1.0"}
          </span>
        </div>
      </div>
    </aside>
  )
}
