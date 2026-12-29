import { useMemo, useState } from "react"
import {
  RiArrowLeftSLine,
  RiHeartFill,
  RiHeartLine,
  RiMusicLine,
  RiPauseFill,
  RiPlayFill,
  RiShuffleLine,
  RiSkipBackFill,
  RiSkipForwardFill,
  RiVolumeDownLine,
  RiVolumeMuteLine,
  RiVolumeUpLine,
} from "@remixicon/react"

import { CoverImage } from "@/components/brand/CoverImage"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { buildAlbums } from "@/lib/albums"
import { displayArtist, formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { useUiStore } from "@/stores/useUiStore"

interface ScrubState {
  songId: number
  value: number
}

export function NowPlayingView() {
  const currentSong = usePlayerStore((state) => state.currentSong)
  const currentTime = usePlayerStore((state) => state.currentTime)
  const duration = usePlayerStore((state) => state.duration)
  const volume = usePlayerStore((state) => state.volume)
  const queueLength = usePlayerStore((state) => state.queue.length)
  const currentIndex = usePlayerStore((state) => state.currentIndex)
  const isPlaying = usePlayerStore((state) => state.isPlaying)
  const shuffle = usePlayerStore((state) => state.shuffle)
  const toggleShuffle = usePlayerStore((state) => state.toggleShuffle)
  const togglePlay = usePlayerStore((state) => state.togglePlay)
  const next = usePlayerStore((state) => state.next)
  const previous = usePlayerStore((state) => state.previous)
  const seekTo = usePlayerStore((state) => state.seekTo)
  const setVolume = usePlayerStore((state) => state.setVolume)

  const songs = useLibraryStore((state) => state.songs)
  const setFavorite = useLibraryStore((state) => state.setFavorite)
  const returnView = useUiStore((state) => state.returnView)
  const setView = useUiStore((state) => state.setView)

  const [scrub, setScrub] = useState<ScrubState | null>(null)

  const albums = useMemo(() => buildAlbums(songs), [songs])
  const currentAlbum = currentSong
    ? (albums.find((album) =>
        album.songs.some((song) => song.id === currentSong.id)
      ) ?? null)
    : null

  if (!currentSong) {
    return (
      <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-7 pb-5 xl:px-14">
        <div className="animate-rise flex items-center justify-between gap-4">
          <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
            <span className="h-px w-7 bg-ink/20" />
            Now playing
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setView(returnView)}
            className="-mr-2 text-muted-ink"
          >
            <RiArrowLeftSLine className="size-4" />
            Back
          </Button>
        </div>

        <section className="glass-panel animate-rise relative mt-5 flex min-h-[320px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[30px] px-8 py-8 text-center">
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
              <RiMusicLine
                aria-hidden="true"
                className="size-6 text-primary-foreground"
              />
            </div>
          </div>
          <h1 className="relative mt-4 font-display text-[34px] leading-none font-extralight tracking-[-0.035em] text-ink">
            Nothing playing yet.
          </h1>
          <p className="relative mt-2.5 max-w-[360px] text-[13px] leading-[1.65] font-light text-muted-ink">
            Pick a song from your library, an album or a playlist and it will
            take the stage here.
          </p>
          <Button
            type="button"
            className="relative mt-5"
            onClick={() => setView({ type: "library" })}
          >
            Go to Library
          </Button>
        </section>
      </div>
    )
  }

  const librarySong = songs.find((song) => song.id === currentSong.id)
  const isFavorite = librarySong?.favorite ?? false
  const effectiveDuration =
    duration > 0 ? duration : currentSong.durationSeconds
  const seekMax = effectiveDuration > 0 ? effectiveDuration : 1
  const activeScrub =
    scrub && scrub.songId === currentSong.id ? scrub.value : null
  const displayTime = activeScrub ?? currentTime
  const volumePercent = Math.round(volume * 100)
  const canSeek = effectiveDuration > 0
  const fallbackInitial = (
    currentSong.album?.trim() ||
    currentSong.title.trim() ||
    "♪"
  )
    .charAt(0)
    .toUpperCase()

  const VolumeIcon =
    volume <= 0.001
      ? RiVolumeMuteLine
      : volume <= 0.5
        ? RiVolumeDownLine
        : RiVolumeUpLine

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-7 pb-5 xl:px-14">
      <div className="animate-rise flex items-center justify-between gap-4">
        <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
          <span className="h-px w-7 bg-ink/20" />
          Now playing
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setView(returnView)}
          title="Back"
          className="-mr-2 text-muted-ink"
        >
          <RiArrowLeftSLine className="size-4" />
          Back
        </Button>
      </div>

      <div className="flex flex-1 items-center py-4">
        <div className="grid w-full grid-cols-[clamp(220px,27vw,330px)_minmax(0,1fr)] items-center gap-8 xl:gap-14">
          {/* Large cover image (or generated fallback) */}
          <div className="relative mx-auto w-full max-w-[330px]">
            <div
              aria-hidden="true"
              className="soft-accent-glow pointer-events-none absolute -inset-8 rounded-full opacity-80 blur-2xl"
            />
            <CoverImage
              key={currentSong.id}
              src={currentSong.coverUrl}
              alt={`${currentSong.title} cover`}
              className="animate-track-in relative aspect-square w-full rounded-[30px] border border-[var(--glass-border)] bg-card/50 shadow-[inset_0_1px_0_var(--glass-highlight),0_45px_80px_-40px_rgba(0,0,0,0.65)]"
              imageClassName="object-cover"
              fallback={
                <span className="album-cover absolute inset-0 block">
                  <span className="absolute inset-[8%] rounded-full border border-ink/15" />
                  <span className="absolute inset-[19%] rounded-full border border-ink/10" />
                  <span className="sun-disc absolute top-[10%] right-[10%] size-[17%] rounded-full" />
                  <span className="absolute bottom-[8%] left-[9%] font-display text-[110px] leading-none font-extralight tracking-[-0.055em] text-ink/90 select-none">
                    {fallbackInitial}
                  </span>
                </span>
              }
            />
          </div>

          {/* Track info + full controls */}
          <div key={currentSong.id} className="animate-track-in min-w-0">
            <div className="flex items-center gap-3 text-[10px] font-medium tracking-[0.24em] text-muted-ink uppercase">
              {currentAlbum ? (
                <button
                  type="button"
                  onClick={() =>
                    setView({ type: "album", albumId: currentAlbum.id })
                  }
                  title={`Open album ${currentAlbum.title}`}
                  className="rounded-full text-left tracking-[0.24em] uppercase transition-colors duration-300 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {currentAlbum.title}
                </button>
              ) : (
                <span>Single track</span>
              )}
              <span className="size-0.5 rounded-full bg-faint" />
              <span className="text-faint tabular-nums">
                {queueLength > 0 && currentIndex >= 0
                  ? `Track ${currentIndex + 1} of ${queueLength}`
                  : "Up next"}
              </span>
            </div>

            <h1
              title={currentSong.title}
              className="mt-4 line-clamp-2 font-display text-[clamp(38px,4.7vw,58px)] leading-[0.95] font-extralight tracking-[-0.045em] text-balance break-words text-ink"
            >
              {currentSong.title}
            </h1>
            <div className="mt-3 flex items-center gap-3">
              <p className="min-w-0 truncate text-[17px] leading-snug font-light tracking-[0.005em] text-muted-ink">
                {displayArtist(currentSong.artist)}
              </p>
              <Button
                type="button"
                variant={isFavorite ? "default" : "secondary"}
                size="icon"
                onClick={() => {
                  void setFavorite(currentSong.id, !isFavorite)
                }}
                aria-label={
                  isFavorite ? "Remove from Favourites" : "Add to Favourites"
                }
                aria-pressed={isFavorite}
                title={
                  isFavorite ? "Remove from Favourites" : "Add to Favourites"
                }
                className="size-9 shrink-0 rounded-full"
              >
                {isFavorite ? (
                  <RiHeartFill aria-hidden="true" className="size-4" />
                ) : (
                  <RiHeartLine aria-hidden="true" className="size-4" />
                )}
              </Button>
            </div>

            <div className="mt-8">
              <Slider
                aria-label="Seek"
                title="Seek (← / →)"
                value={[Math.min(displayTime, seekMax)]}
                min={0}
                max={seekMax}
                step={1}
                disabled={!canSeek}
                onValueChange={(values) => {
                  setScrub({
                    songId: currentSong.id,
                    value: values[0] ?? 0,
                  })
                }}
                onValueCommit={(values) => {
                  seekTo(values[0] ?? 0)
                  setScrub(null)
                }}
                className={cn("w-full", canSeek && "cursor-pointer")}
              />
              <div className="mt-2.5 flex items-center justify-between text-[11.5px] font-light text-faint tabular-nums">
                <span>{formatTime(displayTime)}</span>
                <span>{formatTime(effectiveDuration)}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-center gap-4">
              <Button
                type="button"
                variant={shuffle ? "default" : "secondary"}
                size="icon-lg"
                onClick={toggleShuffle}
                aria-label={shuffle ? "Turn shuffle off" : "Turn shuffle on"}
                aria-pressed={shuffle}
                title={shuffle ? "Shuffle on" : "Shuffle off"}
                className="rounded-full"
              >
                <RiShuffleLine className="size-[18px]" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon-lg"
                onClick={previous}
                aria-label="Previous song"
                title="Previous (Ctrl + ←)"
                className="rounded-full"
              >
                <RiSkipBackFill className="size-[18px]" />
              </Button>

              <Button
                type="button"
                variant="default"
                size="icon-lg"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                title={isPlaying ? "Pause (Space)" : "Play (Space)"}
                className="size-[68px] rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.14),0_20px_40px_-18px_rgba(0,0,0,0.55)]"
              >
                {isPlaying ? (
                  <RiPauseFill className="size-[26px]" />
                ) : (
                  <RiPlayFill className="size-[26px] translate-x-0.5" />
                )}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="icon-lg"
                onClick={next}
                aria-label="Next song"
                title="Next (Ctrl + →)"
                className="rounded-full"
              >
                <RiSkipForwardFill className="size-[18px]" />
              </Button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-3 text-ink/60">
              <VolumeIcon aria-hidden="true" className="size-[18px] shrink-0" />
              <Slider
                aria-label="Volume"
                title="Volume (↑ / ↓)"
                value={[volumePercent]}
                min={0}
                max={100}
                step={1}
                onValueChange={(values) => setVolume((values[0] ?? 0) / 100)}
                className="w-[190px] cursor-pointer"
              />
              <span className="w-8 text-[11px] font-light text-faint tabular-nums">
                {volumePercent}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
