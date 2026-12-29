import { useMemo } from "react"
import { RiHeart3Fill, RiPlayFill } from "@remixicon/react"

import { SongTable } from "@/components/library/SongTable"
import { Button } from "@/components/ui/button"
import { formatTotalDuration, pluralize } from "@/lib/format"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore } from "@/stores/useUiStore"

export function FavoritesView() {
  const songs = useLibraryStore((state) => state.songs)
  const playQueue = usePlayerStore((state) => state.playQueue)
  const setView = useUiStore((state) => state.setView)
  const push = useToastStore((state) => state.push)

  const favorites = useMemo(
    () => songs.filter((song) => song.favorite),
    [songs]
  )
  const totalDuration = favorites.reduce(
    (total, song) => total + (song.missing ? 0 : song.durationSeconds),
    0
  )
  const hasPlayable = favorites.some((song) => !song.missing)

  const handlePlayAll = () => {
    const firstPlayable = favorites.findIndex((song) => !song.missing)
    if (firstPlayable < 0) {
      push("None of your favourites are available on disk.", "error")
      return
    }
    playQueue(favorites, firstPlayable)
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-7 pb-4 xl:px-14">
      <header className="animate-rise flex items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
            <span className="h-px w-7 bg-ink/20" />
            Playlist
          </p>
          <h1 className="mt-3.5 font-display text-[72px] leading-[0.88] font-extralight tracking-[-0.05em] text-ink">
            Favourites
          </h1>
          <p className="mt-3.5 text-[13.5px] leading-[1.6] font-light tracking-[0.005em] text-muted-ink">
            {favorites.length} {pluralize(favorites.length, "song")}
            {favorites.length > 0
              ? ` · ${formatTotalDuration(totalDuration)}`
              : ""}
          </p>
        </div>

        <Button
          type="button"
          onClick={handlePlayAll}
          disabled={!hasPlayable}
          title="Play your favourites"
          className="mb-0.5 shrink-0"
        >
          <RiPlayFill className="size-4" />
          Play favourites
        </Button>
      </header>

      <div
        className="animate-rise mt-6 flex items-baseline justify-between border-b border-line pb-2.5"
        style={{ animationDelay: "90ms" }}
      >
        <span className="text-[10px] font-medium tracking-[0.26em] text-muted-ink uppercase">
          Songs
        </span>
        <span className="text-[11.5px] font-light tracking-[0.03em] text-faint tabular-nums">
          {favorites.length} {pluralize(favorites.length, "track")}
          {favorites.length > 0
            ? ` · ${formatTotalDuration(totalDuration)}`
            : ""}
        </span>
      </div>

      {favorites.length > 0 ? (
        <section
          className="glass-panel animate-rise relative mt-[18px] overflow-hidden rounded-[30px]"
          style={{ animationDelay: "170ms" }}
        >
          <SongTable
            songs={favorites}
            onPlay={(index) => playQueue(favorites, index)}
          />
        </section>
      ) : (
        <section
          className="glass-panel animate-rise relative mt-[18px] flex min-h-[280px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[30px] px-8 py-5 text-center"
          style={{ animationDelay: "170ms" }}
        >
          <div
            aria-hidden="true"
            className="empty-glow pointer-events-none absolute top-1/2 left-1/2 size-[400px] -translate-x-1/2 -translate-y-[62%] rounded-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[var(--glass-highlight)] to-transparent"
          />

          <div
            aria-hidden="true"
            className="relative grid size-[112px] shrink-0 place-items-center"
          >
            <div className="absolute inset-0 rounded-full border border-[var(--glass-border)] bg-card/50 shadow-[0_24px_50px_-32px_rgba(0,0,0,0.45),inset_0_1px_0_var(--glass-highlight)] backdrop-blur-sm" />
            <div className="absolute inset-[9px] rounded-full border border-ink/[0.07]" />
            <div className="accent-tile relative grid size-[62px] place-items-center rounded-[22px]">
              <RiHeart3Fill aria-hidden="true" className="size-[24px]" />
            </div>
            <span className="absolute top-[22px] right-[16px] size-[6px] rounded-full bg-[var(--glass-highlight)] shadow-[0_2px_5px_rgba(0,0,0,0.15)]" />
          </div>

          <h2 className="relative mt-4 font-display text-[32px] leading-none font-extralight tracking-[-0.035em] text-ink">
            No favourites yet.
          </h2>
          <p className="relative mt-2.5 max-w-[390px] text-[13px] leading-[1.65] font-light tracking-[0.005em] text-muted-ink">
            Tap the heart on any song and it will gather here automatically — in
            the library, inside albums, in playlists and on the Now Playing
            screen.
          </p>
          <Button
            type="button"
            className="relative mt-5"
            onClick={() => setView({ type: "library" })}
          >
            Browse Library
          </Button>
        </section>
      )}
    </div>
  )
}
