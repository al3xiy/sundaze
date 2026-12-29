import { useMemo } from "react"
import { RiDeleteBinLine, RiPlayFill } from "@remixicon/react"

import { AlbumArtwork } from "@/components/albums/AlbumArtwork"
import { Button } from "@/components/ui/button"
import { buildAlbums, type Album } from "@/lib/albums"
import { formatTotalDuration, pluralize } from "@/lib/format"
import { removeSongsFromLibrary } from "@/lib/libraryActions"
import { cn } from "@/lib/utils"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore } from "@/stores/useUiStore"

export function AlbumsView() {
  const songs = useLibraryStore((state) => state.songs)
  const playQueue = usePlayerStore((state) => state.playQueue)
  const setView = useUiStore((state) => state.setView)
  const openConfirm = useUiStore((state) => state.openConfirm)
  const push = useToastStore((state) => state.push)
  const albums = useMemo(() => buildAlbums(songs), [songs])

  const totalTracks = albums.reduce(
    (total, album) => total + album.trackCount,
    0
  )
  const totalDuration = albums.reduce(
    (total, album) => total + album.durationSeconds,
    0
  )

  const handlePlayAlbum = (album: Album) => {
    const firstPlayable = album.songs.findIndex((song) => !song.missing)
    if (firstPlayable < 0) {
      push("Every song in this album is missing from disk.", "error")
      return
    }
    playQueue(album.songs, firstPlayable)
  }

  const handleRemoveAlbum = (album: Album) => {
    openConfirm({
      title: "Remove this album from your library?",
      description: `This removes "${album.title}" (${album.trackCount} ${pluralize(album.trackCount, "song")}) from Sundaze and any playlists. Your MP3 files and cover image stay on disk.`,
      confirmLabel: "Remove album",
      onConfirm: async () => {
        await removeSongsFromLibrary(
          album.songs.map((song) => song.id),
          `Removed "${album.title}" from your library. Files stay on disk.`
        )
      },
    })
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-[62px] pb-6 xl:px-14">
      <header className="animate-rise">
        <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
          <span className="h-px w-7 bg-ink/20" />
          Your collection
        </p>
        <h1 className="mt-3.5 font-display text-[72px] leading-[0.88] font-extralight tracking-[-0.05em] text-ink">
          Albums
        </h1>
        <p className="mt-3.5 max-w-[420px] text-[13.5px] leading-[1.6] font-light tracking-[0.005em] text-muted-ink">
          Whole records, kept together. Open an album to see its tracks, or
          press play to hear it from the top.
        </p>
      </header>

      <div
        className="animate-rise mt-6 flex items-baseline justify-between border-b border-line pb-2.5"
        style={{ animationDelay: "90ms" }}
      >
        <span className="text-[10px] font-medium tracking-[0.26em] text-muted-ink uppercase">
          All albums
        </span>
        <span className="text-[11.5px] font-light tracking-[0.03em] text-faint tabular-nums">
          {albums.length} {pluralize(albums.length, "album")}
          {albums.length > 0
            ? ` · ${totalTracks} ${pluralize(totalTracks, "track")} · ${formatTotalDuration(totalDuration)}`
            : ""}
        </span>
      </div>

      {albums.length === 0 ? (
        <section
          className="glass-panel animate-rise relative mt-[18px] flex min-h-[290px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[30px] px-8 py-6 text-center"
          style={{ animationDelay: "170ms" }}
        >
          <div
            aria-hidden="true"
            className="empty-glow pointer-events-none absolute top-1/2 left-1/2 size-[400px] -translate-x-1/2 -translate-y-[62%] rounded-full"
          />
          <div
            aria-hidden="true"
            className="relative grid size-[116px] shrink-0 place-items-center"
          >
            <div className="absolute inset-0 rounded-full border border-[var(--glass-border)] bg-card/50 shadow-[0_24px_50px_-32px_rgba(0,0,0,0.45),inset_0_1px_0_var(--glass-highlight)] backdrop-blur-sm" />
            <div className="absolute inset-[9px] rounded-full border border-ink/[0.07]" />
            <div className="sun-disc relative grid size-[62px] place-items-center rounded-full">
              <span className="font-display text-[26px] leading-none font-light tracking-[-0.04em] text-primary-foreground">
                A
              </span>
            </div>
          </div>
          <h2 className="relative mt-4 font-display text-[32px] leading-none font-extralight tracking-[-0.035em] text-ink">
            No albums yet.
          </h2>
          <p className="relative mt-2.5 max-w-[390px] text-[13px] leading-[1.65] font-light tracking-[0.005em] text-muted-ink">
            Albums are gathered automatically from your library&apos;s MP3 tags.
            Add some music and they&apos;ll appear here.
          </p>
          <Button
            type="button"
            className="relative mt-5"
            onClick={() => setView({ type: "library" })}
          >
            Go to Library
          </Button>
        </section>
      ) : (
        <div
          className="animate-rise mt-5 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4"
          style={{ animationDelay: "170ms" }}
        >
          {albums.map((album) => {
            const hasPlayable = album.songs.some((song) => !song.missing)
            return (
              <div
                key={album.id}
                className={cn(
                  "group relative flex flex-col rounded-[26px] border border-[var(--glass-border)] bg-card/55 p-3.5 shadow-[0_1px_1px_rgba(0,0,0,0.04),0_30px_60px_-44px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-all duration-300 ease-silk",
                  "hover:-translate-y-1 hover:bg-card/80 hover:shadow-[0_28px_60px_-34px_rgba(0,0,0,0.55)]"
                )}
              >
                <button
                  type="button"
                  onClick={() => setView({ type: "album", albumId: album.id })}
                  aria-label={`Open album ${album.title} by ${album.artist}`}
                  className="absolute inset-0 z-0 rounded-[26px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />

                <div className="pointer-events-none relative z-10">
                  <AlbumArtwork album={album} variant="card" />
                  <div className="mt-4 min-w-0 px-1 pb-1">
                    <p
                      title={album.title}
                      className="line-clamp-2 font-display text-[20px] leading-[1.12] font-light tracking-[-0.02em] text-ink"
                    >
                      {album.title}
                    </p>
                    <p className="mt-1 truncate text-[12px] font-light text-muted-ink">
                      {album.artist}
                    </p>
                    <p className="mt-1.5 pr-11 text-[10.5px] font-light tracking-[0.03em] text-faint tabular-nums">
                      {album.trackCount} {pluralize(album.trackCount, "song")}
                      {" · "}
                      {formatTotalDuration(album.durationSeconds)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveAlbum(album)}
                  aria-label={`Remove album ${album.title} from library`}
                  title="Remove album from library (files stay on disk)"
                  className="pointer-events-auto absolute top-5 left-5 z-20 inline-flex size-9 items-center justify-center rounded-full border border-[var(--glass-border)] bg-background/65 text-ink/80 shadow-[0_6px_18px_-10px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all duration-300 ease-silk outline-none hover:bg-destructive hover:text-destructive-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RiDeleteBinLine aria-hidden="true" className="size-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handlePlayAlbum(album)}
                  disabled={!hasPlayable}
                  aria-label={`Play album ${album.title}`}
                  title={
                    hasPlayable
                      ? `Play ${album.title}`
                      : "All songs in this album are missing"
                  }
                  className="pointer-events-auto absolute right-4 bottom-4 z-20 inline-flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_rgba(0,0,0,0.55)] transition-all duration-300 ease-silk outline-none hover:scale-105 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100"
                >
                  <RiPlayFill
                    aria-hidden="true"
                    className="size-[18px] translate-x-px"
                  />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
