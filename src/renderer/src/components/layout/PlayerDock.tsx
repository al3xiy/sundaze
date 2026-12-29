import { useState } from "react"
import {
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
import { displayArtist, formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { useUiStore } from "@/stores/useUiStore"

interface ScrubState {
  songId: number
  value: number
}

export function PlayerDock() {
  const currentSong = usePlayerStore((state) => state.currentSong)
  const shuffle = usePlayerStore((state) => state.shuffle)
  const toggleShuffle = usePlayerStore((state) => state.toggleShuffle)
  const isPlaying = usePlayerStore((state) => state.isPlaying)
  const currentTime = usePlayerStore((state) => state.currentTime)
  const duration = usePlayerStore((state) => state.duration)
  const volume = usePlayerStore((state) => state.volume)
  const togglePlay = usePlayerStore((state) => state.togglePlay)
  const next = usePlayerStore((state) => state.next)
  const previous = usePlayerStore((state) => state.previous)
  const seekTo = usePlayerStore((state) => state.seekTo)
  const setVolume = usePlayerStore((state) => state.setVolume)
  const setView = useUiStore((state) => state.setView)

  const [scrub, setScrub] = useState<ScrubState | null>(null)

  const hasSong = currentSong !== null
  const fallbackDuration = currentSong?.durationSeconds ?? 0
  const effectiveDuration = duration > 0 ? duration : fallbackDuration
  const seekMax = effectiveDuration > 0 ? effectiveDuration : 1
  const activeScrub =
    scrub && currentSong && scrub.songId === currentSong.id ? scrub.value : null
  const displayTime = activeScrub ?? currentTime
  const volumePercent = Math.round(volume * 100)

  const VolumeIcon =
    volume <= 0.001
      ? RiVolumeMuteLine
      : volume <= 0.5
        ? RiVolumeDownLine
        : RiVolumeUpLine

  return (
    <footer className="relative z-20 flex h-[104px] shrink-0 items-center border-t border-line bg-card/55 px-8 backdrop-blur-2xl">
      <div className="grid w-full grid-cols-[minmax(190px,1fr)_minmax(320px,1.5fr)_minmax(150px,1fr)] items-center gap-6">
        {/* Now playing — click to open the full track screen */}
        <button
          type="button"
          disabled={!hasSong}
          onClick={() => setView({ type: "now-playing" })}
          aria-label={hasSong ? "Open now playing screen" : undefined}
          title={hasSong ? "Open now playing screen" : undefined}
          className={cn(
            "-ml-2 flex min-w-0 items-center gap-4 rounded-2xl p-2 text-left transition-colors duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
            hasSong ? "cursor-pointer hover:bg-card/50" : "cursor-default"
          )}
        >
          <CoverImage
            src={currentSong?.coverUrl ?? null}
            alt={currentSong ? `${currentSong.title} cover` : ""}
            className="size-[56px] shrink-0 rounded-[18px] border border-[var(--glass-border)] shadow-[inset_0_1px_0_var(--glass-highlight),0_12px_24px_-16px_rgba(0,0,0,0.45)]"
            imageClassName="object-cover"
            fallback={
              <span
                className={cn(
                  "grid size-full place-items-center",
                  hasSong ? "art-tile-active" : "art-tile"
                )}
              >
                <RiMusicLine
                  aria-hidden="true"
                  className={cn(
                    "size-[20px]",
                    hasSong ? "text-primary-foreground" : "text-ink/35"
                  )}
                />
              </span>
            }
          />
          <span
            key={currentSong?.id ?? "idle"}
            className="animate-track-in min-w-0 flex-1"
          >
            <span
              className={cn(
                "block truncate font-display text-[17px] leading-tight font-light tracking-[-0.01em]",
                hasSong ? "text-ink" : "text-ink/65"
              )}
            >
              {currentSong ? currentSong.title : "Not playing"}
            </span>
            <span className="mt-1 block truncate text-[11.5px] font-light tracking-[0.01em] text-faint">
              {currentSong
                ? displayArtist(currentSong.artist)
                : "Choose a song from your library"}
            </span>
          </span>
        </button>

        {/* Transport + seek */}
        <div className="flex min-w-0 flex-col items-center gap-2.5">
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant={shuffle ? "default" : "ghost"}
              size="icon"
              onClick={toggleShuffle}
              aria-label={shuffle ? "Turn shuffle off" : "Turn shuffle on"}
              aria-pressed={shuffle}
              title={shuffle ? "Shuffle on" : "Shuffle off"}
              className={cn(
                "size-9 rounded-full",
                !shuffle && "text-ink/55 hover:text-ink"
              )}
            >
              <RiShuffleLine className="size-[16px]" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={!hasSong}
              onClick={previous}
              aria-label="Previous song"
              title="Previous (Ctrl + ←)"
              className="size-9 text-ink/60 hover:text-ink disabled:text-ink/25 disabled:opacity-100"
            >
              <RiSkipBackFill className="size-[17px]" />
            </Button>
            <Button
              type="button"
              variant="default"
              size="icon-lg"
              disabled={!hasSong}
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              title={isPlaying ? "Pause (Space)" : "Play (Space)"}
              className="size-12 rounded-full disabled:bg-ink/10 disabled:text-ink/25 disabled:opacity-100 disabled:shadow-none"
            >
              {isPlaying ? (
                <RiPauseFill className="size-[19px]" />
              ) : (
                <RiPlayFill className="size-[19px] translate-x-px" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={!hasSong}
              onClick={next}
              aria-label="Next song"
              title="Next (Ctrl + →)"
              className="size-9 text-ink/60 hover:text-ink disabled:text-ink/25 disabled:opacity-100"
            >
              <RiSkipForwardFill className="size-[17px]" />
            </Button>
          </div>
          <div className="flex w-full max-w-[520px] items-center gap-3">
            <span className="w-9 text-right text-[10.5px] font-light text-faint tabular-nums">
              {formatTime(displayTime)}
            </span>
            <Slider
              aria-label="Seek"
              title="Seek (← / →)"
              value={[Math.min(displayTime, seekMax)]}
              min={0}
              max={seekMax}
              step={1}
              disabled={!hasSong || effectiveDuration <= 0}
              onValueChange={(values) => {
                if (currentSong) {
                  setScrub({
                    songId: currentSong.id,
                    value: values[0] ?? 0,
                  })
                }
              }}
              onValueCommit={(values) => {
                seekTo(values[0] ?? 0)
                setScrub(null)
              }}
              className={cn(
                "flex-1",
                hasSong && effectiveDuration > 0 && "cursor-pointer"
              )}
            />
            <span className="w-9 text-[10.5px] font-light text-faint tabular-nums">
              {formatTime(effectiveDuration)}
            </span>
          </div>
        </div>

        {/* Volume */}
        <div className="flex items-center justify-end gap-3 text-ink/45">
          <VolumeIcon aria-hidden="true" className="size-[18px] shrink-0" />
          <Slider
            aria-label="Volume"
            title="Volume (↑ / ↓)"
            value={[volumePercent]}
            min={0}
            max={100}
            step={1}
            onValueChange={(values) => setVolume((values[0] ?? 0) / 100)}
            className="w-[104px] cursor-pointer"
          />
        </div>
      </div>
    </footer>
  )
}
