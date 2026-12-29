import {
  RiAddLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiErrorWarningLine,
  RiHeartFill,
  RiHeartLine,
  RiMusicLine,
  RiPlayFill,
  RiPlayListAddLine,
  RiPlayListLine,
} from "@remixicon/react"
import type { Playlist, Song } from "@shared/types"

import { CoverImage } from "@/components/brand/CoverImage"
import { NowPlayingBars } from "@/components/player/NowPlayingBars"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  displayAlbum,
  displayArtist,
  formatTime,
  getErrorMessage,
} from "@/lib/format"
import { removeSongsFromLibrary } from "@/lib/libraryActions"
import { cn } from "@/lib/utils"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore } from "@/stores/useUiStore"

const ROW_LAYOUT =
  "grid grid-cols-[28px_minmax(0,2.3fr)_minmax(0,1.25fr)_minmax(0,1.25fr)_54px_100px] items-center gap-3"

interface SongTableProps {
  songs: Song[]
  onPlay: (index: number) => void
  /** When set, the table shows a "remove from playlist" action alongside delete. */
  playlistId?: number
  onRemove?: (song: Song) => void
}

export function SongTable({
  songs,
  onPlay,
  playlistId,
  onRemove,
}: SongTableProps) {
  const currentSongId = usePlayerStore((state) => state.currentSong?.id ?? null)
  const isPlaying = usePlayerStore((state) => state.isPlaying)
  const playlists = usePlaylistStore((state) => state.playlists)
  const addSong = usePlaylistStore((state) => state.addSong)
  const setFavorite = useLibraryStore((state) => state.setFavorite)
  const openPlaylistDialog = useUiStore((state) => state.openPlaylistDialog)
  const push = useToastStore((state) => state.push)
  const isPlaylist = playlistId !== undefined

  const handleAddToPlaylist = async (playlist: Playlist, song: Song) => {
    try {
      const result = await addSong(playlist.id, song.id)
      if (result.added) {
        push(`Added "${song.title}" to "${playlist.name}".`, "success")
      } else {
        push(`"${song.title}" is already in "${playlist.name}".`, "info")
      }
    } catch (error) {
      push(getErrorMessage(error), "error")
    }
  }

  return (
    <div>
      <div
        className={cn(
          ROW_LAYOUT,
          "border-b border-line px-5 py-3 text-[9.5px] font-medium tracking-[0.2em] text-faint uppercase"
        )}
      >
        <span aria-hidden="true" />
        <span>Title</span>
        <span>Artist</span>
        <span>Album</span>
        <span className="text-right">Time</span>
        <span aria-hidden="true" />
      </div>

      <div className="divide-y divide-line/70">
        {songs.map((song, index) => {
          const isActive = currentSongId === song.id
          const number = String(index + 1).padStart(2, "0")

          return (
            <div
              key={song.id}
              data-active={isActive ? "true" : undefined}
              className="group relative transition-colors duration-300 ease-silk hover:bg-card/65 data-[active=true]:bg-card/80"
            >
              <button
                type="button"
                onClick={() => onPlay(index)}
                disabled={song.missing}
                aria-label={
                  song.missing
                    ? `${song.title} is missing from disk`
                    : `Play ${song.title}`
                }
                className="absolute inset-0 z-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ink/15 focus-visible:ring-inset disabled:cursor-default"
              />

              <div
                className={cn(
                  ROW_LAYOUT,
                  "pointer-events-none relative z-10 px-5 py-3"
                )}
              >
                <div className="flex items-center justify-center">
                  {isActive ? (
                    <NowPlayingBars playing={isPlaying} />
                  ) : song.missing ? (
                    <RiErrorWarningLine
                      aria-hidden="true"
                      className="size-[15px] text-destructive/55"
                    />
                  ) : (
                    <>
                      <span className="text-[11px] font-light text-faint tabular-nums group-hover:hidden">
                        {number}
                      </span>
                      <RiPlayFill
                        aria-hidden="true"
                        className="hidden size-3.5 translate-x-px text-ink/60 group-hover:block"
                      />
                    </>
                  )}
                </div>

                <div className="flex min-w-0 items-center gap-3">
                  <CoverImage
                    src={song.coverUrl}
                    alt=""
                    className={cn(
                      "size-10 shrink-0 rounded-[11px] border border-[var(--glass-border)] bg-card/50 shadow-[inset_0_1px_0_var(--glass-highlight)]",
                      song.missing && "opacity-55"
                    )}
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
                    <p
                      className={cn(
                        "truncate font-display text-[17px] leading-tight tracking-[-0.012em]",
                        isActive
                          ? "font-normal text-ink"
                          : song.missing
                            ? "font-light text-ink/40"
                            : "font-light text-ink/85"
                      )}
                    >
                      {song.title}
                    </p>
                    {song.missing ? (
                      <p className="mt-1 text-[9.5px] font-medium tracking-[0.2em] text-destructive/75 uppercase">
                        File missing
                      </p>
                    ) : null}
                  </div>
                </div>

                <p
                  className={cn(
                    "truncate text-[12.5px] font-light",
                    song.missing ? "text-faint/75" : "text-muted-ink"
                  )}
                >
                  {displayArtist(song.artist)}
                </p>

                <p
                  className={cn(
                    "truncate text-[12.5px] font-light",
                    song.missing ? "text-faint/75" : "text-muted-ink"
                  )}
                >
                  {displayAlbum(song.album)}
                </p>

                <p className="text-right text-[11.5px] font-light text-faint tabular-nums">
                  {formatTime(song.durationSeconds)}
                </p>

                <div className="pointer-events-auto flex items-center justify-end gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      void setFavorite(song.id, !song.favorite)
                    }}
                    aria-label={
                      song.favorite
                        ? `Remove ${song.title} from favourites`
                        : `Add ${song.title} to favourites`
                    }
                    aria-pressed={song.favorite}
                    title={
                      song.favorite
                        ? "Remove from Favourites"
                        : "Add to Favourites"
                    }
                    className={cn(
                      "inline-flex size-8 items-center justify-center rounded-full transition-all duration-300 ease-silk outline-none hover:bg-sun/10 focus-visible:ring-2 focus-visible:ring-ring",
                      song.favorite ? "text-sun" : "text-faint hover:text-ink"
                    )}
                  >
                    {song.favorite ? (
                      <RiHeartFill aria-hidden="true" className="size-4" />
                    ) : (
                      <RiHeartLine aria-hidden="true" className="size-4" />
                    )}
                  </button>

                  {isPlaylist ? (
                    <button
                      type="button"
                      onClick={() => onRemove?.(song)}
                      aria-label={`Remove ${song.title} from this playlist`}
                      title="Remove from playlist"
                      className="inline-flex size-8 items-center justify-center rounded-full text-faint transition-all duration-300 ease-silk outline-none hover:bg-ink/[0.07] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <RiCloseLine className="size-4" />
                    </button>
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Add ${song.title} to a playlist`}
                          title="Add to playlist"
                          className="inline-flex size-8 items-center justify-center rounded-full text-faint transition-all duration-300 ease-silk outline-none hover:bg-ink/[0.06] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-ink/[0.06] data-[state=open]:text-ink"
                        >
                          <RiPlayListAddLine className="size-[17px]" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" side="bottom">
                        <DropdownMenuLabel>Add to playlist</DropdownMenuLabel>
                        {playlists.map((playlist) => (
                          <DropdownMenuItem
                            key={playlist.id}
                            onSelect={() => {
                              void handleAddToPlaylist(playlist, song)
                            }}
                          >
                            <RiPlayListLine className="text-faint" />
                            <span className="truncate">{playlist.name}</span>
                          </DropdownMenuItem>
                        ))}
                        {playlists.length > 0 ? (
                          <DropdownMenuSeparator />
                        ) : null}
                        <DropdownMenuItem
                          onSelect={() =>
                            openPlaylistDialog({
                              mode: "create",
                              addSongId: song.id,
                            })
                          }
                        >
                          <RiAddLine className="text-faint" />
                          <span>New playlist…</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      void removeSongsFromLibrary([song.id])
                    }}
                    aria-label={`Remove ${song.title} from library`}
                    title="Remove from library (file stays on disk)"
                    className="inline-flex size-8 items-center justify-center rounded-full text-faint transition-all duration-300 ease-silk outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RiDeleteBinLine className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
