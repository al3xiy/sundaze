import { useRef, useState } from "react"
import {
  RiAddLine,
  RiCheckLine,
  RiCloseLine,
  RiMusicLine,
  RiSearchLine,
} from "@remixicon/react"
import type { Song } from "@shared/types"

import { CoverImage } from "@/components/brand/CoverImage"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { displayArtist, getErrorMessage, pluralize } from "@/lib/format"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore } from "@/stores/useUiStore"

export function AddSongsDialog() {
  const playlistId = useUiStore((state) => state.addSongsPlaylistId)
  const closeAddSongs = useUiStore((state) => state.closeAddSongs)

  if (playlistId === null) {
    return null
  }

  return (
    <AddSongsDialogContent
      key={playlistId}
      playlistId={playlistId}
      onClose={closeAddSongs}
    />
  )
}

function AddSongsDialogContent({
  playlistId,
  onClose,
}: {
  playlistId: number
  onClose: () => void
}) {
  const songs = useLibraryStore((state) => state.songs)
  const activePlaylist = usePlaylistStore((state) => state.activePlaylist)
  const addSong = usePlaylistStore((state) => state.addSong)
  const setView = useUiStore((state) => state.setView)
  const push = useToastStore((state) => state.push)

  const [query, setQuery] = useState("")
  const [pendingIds, setPendingIds] = useState<Set<number>>(() => new Set())
  const searchRef = useRef<HTMLInputElement>(null)

  const playlist = activePlaylist?.id === playlistId ? activePlaylist : null
  const memberIds = new Set(playlist?.songs.map((song) => song.id) ?? [])

  const normalizedQuery = query.trim().toLowerCase()
  const filteredSongs = songs.filter((song) => {
    if (normalizedQuery.length === 0) {
      return true
    }
    return [song.title, song.artist, song.album, song.filename].some((value) =>
      value?.toLowerCase().includes(normalizedQuery)
    )
  })

  const handleAdd = async (song: Song) => {
    if (pendingIds.has(song.id)) {
      return
    }

    setPendingIds((previous) => new Set(previous).add(song.id))
    try {
      const result = await addSong(playlistId, song.id)
      if (!result.added) {
        push(`"${song.title}" is already in this playlist.`, "info")
      }
    } catch (error) {
      push(getErrorMessage(error), "error")
    } finally {
      setPendingIds((previous) => {
        const next = new Set(previous)
        next.delete(song.id)
        return next
      })
    }
  }

  const goToLibrary = () => {
    onClose()
    setView({ type: "library" })
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <DialogContent
        showCloseButton
        className="max-w-[560px] gap-0 p-0"
        onOpenAutoFocus={(event) => {
          if (songs.length > 0) {
            event.preventDefault()
            searchRef.current?.focus()
          }
        }}
      >
        <DialogHeader className="px-7 pt-7 pr-14 pb-4">
          <DialogTitle>Add songs</DialogTitle>
          <DialogDescription>
            {playlist
              ? `Choose songs from your library for "${playlist.name}".`
              : "Choose songs from your library."}
          </DialogDescription>
        </DialogHeader>

        {songs.length === 0 ? (
          <div className="flex flex-col items-center px-8 pt-2 pb-8 text-center">
            <div className="accent-tile grid size-14 place-items-center rounded-[20px]">
              <RiMusicLine className="size-5" />
            </div>
            <h3 className="mt-5 font-display text-[24px] leading-none font-light tracking-[-0.03em] text-ink">
              Your library is empty.
            </h3>
            <p className="mt-2.5 max-w-[320px] text-[13px] leading-relaxed font-light text-muted-ink">
              Add some MP3 files first, then come back to build this playlist.
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-5"
              onClick={goToLibrary}
            >
              Go to Library
            </Button>
          </div>
        ) : (
          <>
            <div className="px-7 pb-4">
              <div className="relative">
                <RiSearchLine
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-faint"
                />
                <Input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search your library"
                  aria-label="Search your library"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-11 pr-10 pl-11"
                />
                {query.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("")
                      searchRef.current?.focus()
                    }}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-faint transition-colors duration-200 outline-none hover:bg-ink/[0.06] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RiCloseLine className="size-3.5" />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="scroll-area max-h-[min(360px,45vh)] overflow-y-auto px-4 pb-3">
              {filteredSongs.length === 0 ? (
                <p className="px-4 py-10 text-center text-[13px] font-light text-muted-ink">
                  No songs match &ldquo;{query.trim()}&rdquo;.
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {filteredSongs.map((song) => {
                    const isMember = memberIds.has(song.id)
                    const isPending = pendingIds.has(song.id)

                    return (
                      <li
                        key={song.id}
                        className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-300 hover:bg-card/80"
                      >
                        <CoverImage
                          src={song.coverUrl}
                          alt=""
                          className="size-10 shrink-0 rounded-[13px] border border-[var(--glass-border)] bg-card/50 shadow-[inset_0_1px_0_var(--glass-highlight)]"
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
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[16px] leading-tight font-light tracking-[-0.01em] text-ink/85">
                            {song.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11.5px] font-light text-muted-ink">
                            {displayArtist(song.artist)}
                            {song.missing ? " · File missing" : ""}
                          </p>
                        </div>

                        {isMember ? (
                          <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-light text-sage">
                            <RiCheckLine
                              aria-hidden="true"
                              className="size-3.5"
                            />
                            Added
                          </span>
                        ) : (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => void handleAdd(song)}
                            disabled={isPending || song.missing}
                            title={
                              song.missing
                                ? "This file is missing from disk"
                                : `Add ${song.title}`
                            }
                            className="h-8 shrink-0 px-3.5 text-[11.5px]"
                          >
                            <RiAddLine className="size-3.5" />
                            {isPending ? "Adding…" : "Add"}
                          </Button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-line px-7 py-4">
              <span className="text-[11.5px] font-light tracking-[0.02em] text-faint tabular-nums">
                {playlist?.songs.length ?? 0}{" "}
                {pluralize(playlist?.songs.length ?? 0, "song")} in this
                playlist
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onClose}
              >
                Done
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
