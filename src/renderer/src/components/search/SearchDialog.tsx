import { useRef, useState } from "react"
import {
  RiCloseLine,
  RiHeartFill,
  RiMusicLine,
  RiPlayFill,
  RiSearchLine,
} from "@remixicon/react"
import type { Song } from "@shared/types"

import { CoverImage } from "@/components/brand/CoverImage"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  displayAlbum,
  displayArtist,
  formatTime,
  pluralize,
} from "@/lib/format"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { useUiStore } from "@/stores/useUiStore"

const MAX_RESULTS = 60

export function SearchDialog() {
  const searchOpen = useUiStore((state) => state.searchOpen)
  if (!searchOpen) {
    return null
  }
  return <SearchDialogContent />
}

function SearchDialogContent() {
  const closeSearch = useUiStore((state) => state.closeSearch)
  const songs = useLibraryStore((state) => state.songs)
  const playQueue = usePlayerStore((state) => state.playQueue)

  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const normalized = query.trim().toLowerCase()
  const matches =
    normalized.length === 0
      ? []
      : songs.filter((song) => {
          return (
            song.title.toLowerCase().includes(normalized) ||
            (song.artist?.toLowerCase().includes(normalized) ?? false) ||
            (song.album?.toLowerCase().includes(normalized) ?? false)
          )
        })
  const visibleMatches = matches.slice(0, MAX_RESULTS)

  const handleSelect = (song: Song) => {
    if (song.missing) {
      return
    }
    const index = songs.findIndex((item) => item.id === song.id)
    if (index < 0) {
      return
    }
    playQueue(songs, index)
    closeSearch()
  }

  const resultSummary =
    normalized.length === 0
      ? `${songs.length} songs in your library`
      : matches.length === 0
        ? "No matches"
        : matches.length > visibleMatches.length
          ? `Showing ${visibleMatches.length} of ${matches.length} songs`
          : `${matches.length} ${pluralize(matches.length, "match", "matches")}`

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          closeSearch()
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-[10vh] max-w-[640px] translate-y-0 gap-0 overflow-hidden p-0"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          inputRef.current?.focus()
        }}
      >
        <DialogTitle className="sr-only">Search music</DialogTitle>
        <DialogDescription className="sr-only">
          Find songs in your library by title, artist or album.
        </DialogDescription>

        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <RiSearchLine
            aria-hidden="true"
            className="size-5 shrink-0 text-faint"
          />
          <Input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by song or artist…"
            aria-label="Search music"
            autoComplete="off"
            spellCheck={false}
            className="h-9 flex-1 border-0 bg-transparent px-0 text-[16px] shadow-none selection:bg-accent/25 focus-visible:border-transparent focus-visible:bg-transparent focus-visible:ring-0"
          />
          {query.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-faint transition-colors duration-200 outline-none hover:bg-ink/[0.07] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RiCloseLine aria-hidden="true" className="size-4" />
            </button>
          ) : null}
          <kbd className="shrink-0 rounded-md border border-line bg-background/50 px-1.5 py-0.5 text-[9px] font-medium tracking-[0.12em] text-faint uppercase">
            Esc
          </kbd>
        </div>

        <div className="scroll-area max-h-[min(440px,52vh)] min-h-[190px] overflow-y-auto p-2">
          {normalized.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <div className="accent-tile grid size-12 place-items-center rounded-[18px]">
                <RiSearchLine aria-hidden="true" className="size-5" />
              </div>
              <p className="mt-4 font-display text-[24px] leading-none font-light tracking-[-0.03em] text-ink">
                Search your music
              </p>
              <p className="mt-2.5 max-w-[340px] text-[12.5px] leading-relaxed font-light text-muted-ink">
                Type a song name or artist to filter your {songs.length} tracks.
                Click a result to play it right away.
              </p>
            </div>
          ) : visibleMatches.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <div className="grid size-12 place-items-center rounded-[18px] border border-line bg-card/60">
                <RiMusicLine aria-hidden="true" className="size-5 text-faint" />
              </div>
              <p className="mt-4 font-display text-[24px] leading-none font-light tracking-[-0.03em] text-ink">
                No songs found.
              </p>
              <p className="mt-2.5 max-w-[340px] text-[12.5px] leading-relaxed font-light text-muted-ink">
                Nothing in your library matches &ldquo;{query.trim()}&rdquo;.
                Try a different title or artist.
              </p>
            </div>
          ) : (
            <ul className="space-y-0.5">
              {visibleMatches.map((song) => (
                <li key={song.id}>
                  <button
                    type="button"
                    disabled={song.missing}
                    onClick={() => handleSelect(song)}
                    className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors duration-200 outline-none hover:bg-card/75 focus-visible:bg-card/75 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-50"
                  >
                    <CoverImage
                      src={song.coverUrl}
                      alt=""
                      className="size-10 shrink-0 rounded-[11px] border border-[var(--glass-border)] bg-card/50"
                      imageClassName="object-cover"
                      fallback={
                        <span className="art-tile grid size-full place-items-center">
                          <RiMusicLine
                            aria-hidden="true"
                            className="size-4 text-ink/40"
                          />
                        </span>
                      }
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[16px] leading-tight font-light tracking-[-0.01em] text-ink">
                        {song.title}
                      </span>
                      <span className="mt-1 block truncate text-[11.5px] font-light text-muted-ink">
                        {displayArtist(song.artist)} ·{" "}
                        {displayAlbum(song.album)}
                        {song.missing ? " · File missing" : ""}
                      </span>
                    </span>
                    {song.favorite ? (
                      <RiHeartFill
                        aria-label="Favourite"
                        className="size-3.5 shrink-0 text-sun"
                      />
                    ) : null}
                    <span className="shrink-0 text-[11px] font-light text-faint tabular-nums">
                      {formatTime(song.durationSeconds)}
                    </span>
                    <RiPlayFill
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-faint opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-[10.5px] font-light tracking-[0.02em] text-faint">
          <span className="tabular-nums">{resultSummary}</span>
          <span>Click a song to play</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
