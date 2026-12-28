import { RiMusicLine } from "@remixicon/react"

import { SunMark } from "@/components/brand/SunMark"
import { cn } from "@/lib/utils"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { useUiStore } from "@/stores/useUiStore"

interface SidebarProps {
  version?: string
}

export function Sidebar({ version }: SidebarProps) {
  const view = useUiStore((state) => state.view)
  const setView = useUiStore((state) => state.setView)
  const trackCount = useLibraryStore((state) => state.songs.length)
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

      <div className="mt-11">
        <p className="px-4 text-[10px] font-medium tracking-[0.26em] text-faint uppercase">
          Playlists
        </p>
        <p className="mt-4 max-w-[170px] px-4 text-[13px] leading-relaxed font-light text-faint">
          Your playlists will gather here.
        </p>
      </div>

      <div className="mt-auto px-3">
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
