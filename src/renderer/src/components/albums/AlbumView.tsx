import { useMemo } from "react"
import { RiDeleteBinLine, RiPlayFill } from "@remixicon/react"

import { AlbumArtwork } from "@/components/albums/AlbumArtwork"
import { SongTable } from "@/components/library/SongTable"
import { Button } from "@/components/ui/button"
import { buildAlbums, findAlbum, type Album } from "@/lib/albums"
import { formatTotalDuration, pluralize } from "@/lib/format"
import { removeSongsFromLibrary } from "@/lib/libraryActions"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore } from "@/stores/useUiStore"

export function AlbumView({ albumId }: { albumId: string }) {
  const songs = useLibraryStore((state) => state.songs)
  const playQueue = usePlayerStore((state) => state.playQueue)
  const setView = useUiStore((state) => state.setView)
  const openConfirm = useUiStore((state) => state.openConfirm)
  const push = useToastStore((state) => state.push)
  const albums = useMemo(() => buildAlbums(songs), [songs])
  const album = findAlbum(albums, albumId)

  const handlePlayAlbum = (target: Album) => {
    const firstPlayable = target.songs.findIndex((song) => !song.missing)
    if (firstPlayable < 0) {
      push("Every song in this album is missing from disk.", "error")
      return
    }
    playQueue(target.songs, firstPlayable)
  }

  if (!album) {
    return (
      <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-[62px] pb-6 xl:px-14">
        <section className="glass-panel animate-rise relative flex min-h-[320px] flex-1 flex-col items-center justify-center rounded-[30px] px-8 py-8 text-center">
          <h2 className="font-display text-[34px] leading-none font-extralight tracking-[-0.035em] text-ink">
            Album not found.
          </h2>
          <p className="mt-3 max-w-[320px] text-[13px] leading-relaxed font-light text-muted-ink">
            Its songs may have been removed from your library.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-6"
            onClick={() => setView({ type: "albums" })}
          >
            Back to Albums
          </Button>
        </section>
      </div>
    )
  }

  const hasPlayable = album.songs.some((song) => !song.missing)

  const handleRemoveAlbum = (target: Album) => {
    openConfirm({
      title: "Remove this album from your library?",
      description: `This removes "${target.title}" (${target.trackCount} ${pluralize(target.trackCount, "song")}) from Sundaze and any playlists. Your MP3 files and cover image stay on disk.`,
      confirmLabel: "Remove album",
      onConfirm: async () => {
        const ok = await removeSongsFromLibrary(
          target.songs.map((song) => song.id),
          `Removed "${target.title}" from your library. Files stay on disk.`
        )
        if (ok) {
          setView({ type: "albums" })
        }
      },
    })
  }

  const titleSize =
    album.title.length > 30
      ? "text-[40px] leading-[0.96]"
      : album.title.length > 18
        ? "text-[50px] leading-[0.92]"
        : "text-[62px] leading-[0.88]"

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-[62px] pb-4 xl:px-14">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-6">
        <div className="flex min-w-0 items-end gap-6">
          <AlbumArtwork album={album} variant="header" className="w-[128px]" />
          <div className="min-w-0">
            <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
              <span className="h-px w-7 bg-ink/20" />
              Album
            </p>
            <h1
              className={`mt-3 font-display font-extralight tracking-[-0.05em] text-balance break-words text-ink ${titleSize}`}
            >
              {album.title}
            </h1>
            <p className="mt-3 text-[13.5px] leading-[1.6] font-light tracking-[0.005em] text-muted-ink">
              {album.artist} · {album.trackCount}{" "}
              {pluralize(album.trackCount, "song")} ·{" "}
              {formatTotalDuration(album.durationSeconds)}
            </p>
          </div>
        </div>

        <div className="mb-0.5 flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setView({ type: "albums" })}
            title="Back to Albums"
          >
            Albums
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => handleRemoveAlbum(album)}
            aria-label={`Remove album ${album.title} from library`}
            title="Remove album from library (files stay on disk)"
            className="hover:bg-destructive/10 hover:text-destructive"
          >
            <RiDeleteBinLine className="size-4" />
          </Button>
          <Button
            type="button"
            onClick={() => handlePlayAlbum(album)}
            disabled={!hasPlayable}
            title={
              hasPlayable
                ? `Play ${album.title}`
                : "All songs in this album are missing"
            }
          >
            <RiPlayFill className="size-4" />
            Play album
          </Button>
        </div>
      </header>

      <div
        className="animate-rise mt-6 flex items-baseline justify-between border-b border-line pb-2.5"
        style={{ animationDelay: "90ms" }}
      >
        <span className="text-[10px] font-medium tracking-[0.26em] text-muted-ink uppercase">
          Tracks
        </span>
        <span className="text-[11.5px] font-light tracking-[0.03em] text-faint tabular-nums">
          {album.trackCount} {pluralize(album.trackCount, "track")} ·{" "}
          {formatTotalDuration(album.durationSeconds)}
        </span>
      </div>

      <section
        className="glass-panel animate-rise relative mt-[18px] overflow-hidden rounded-[30px]"
        style={{ animationDelay: "170ms" }}
      >
        <SongTable
          songs={album.songs}
          onPlay={(index) => playQueue(album.songs, index)}
        />
      </section>
    </div>
  )
}
