import { useState } from "react"
import {
  RiMusicLine,
  RiPauseFill,
  RiPlayFill,
  RiSkipBackFill,
  RiSkipForwardFill,
  RiVolumeDownLine,
  RiVolumeMuteLine,
  RiVolumeUpLine,
} from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { displayArtist, formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { usePlayerStore } from "@/stores/usePlayerStore"

interface ScrubState {
  songId: number
  value: number
}

export function PlayerDock() {
  const currentSong = usePlayerStore((state) => state.currentSong)
  const isPlaying = usePlayerStore((state) => state.isPlaying)
  const currentTime = usePlayerStore((state) => state.currentTime)
  const duration = usePlayerStore((state) => state.duration)
  const volume = usePlayerStore((state) => state.volume)
  const togglePlay = usePlayerStore((state) => state.togglePlay)
  const next = usePlayerStore((state) => state.next)
  const previous = usePlayerStore((state) => state.previous)
  const seekTo = usePlayerStore((state) => state.seekTo)
  const setVolume = usePlayerStore((state) => state.setVolume)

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
    <footer className="relative z-20 flex h-[104px] shrink-0 items-center border-t border-line bg-white/55 px-8 backdrop-blur-2xl">
      <div className="grid w-full grid-cols-[minmax(190px,1fr)_minmax(320px,1.5fr)_minmax(150px,1fr)] items-center gap-6">
        {/* Now playing */}
        <div className="flex min-w-0 items-center gap-4">
          <div
            className={cn(
              "relative grid size-[56px] shrink-0 place-items-center overflow-hidden rounded-[18px] border border-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_12px_24px_-16px_rgba(23,22,20,0.35)] transition-colors duration-500",
              hasSong
                ? "bg-[linear-gradient(145deg,#f8ead5_0%,#f0cfa4_55%,#e5ae72_100%)]"
                : "bg-[linear-gradient(145deg,#efebe4_0%,#e2ddd4_55%,#d6d0c6_100%)]"
            )}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_22%,rgba(255,255,255,0.5),transparent_55%)]" />
            <RiMusicLine
              aria-hidden="true"
              className={cn(
                "relative size-[20px] transition-colors duration-500",
                hasSong ? "text-ink/45" : "text-ink/30"
              )}
            />
          </div>
          <div
            key={currentSong?.id ?? "idle"}
            className="animate-track-in min-w-0"
          >
            <p
              className={cn(
                "truncate font-display text-[17px] leading-tight font-light tracking-[-0.01em]",
                hasSong ? "text-ink" : "text-ink/65"
              )}
            >
              {currentSong ? currentSong.title : "Not playing"}
            </p>
            <p className="mt-1 truncate text-[11.5px] font-light tracking-[0.01em] text-faint">
              {currentSong
                ? displayArtist(currentSong.artist)
                : "Choose a song from your library"}
            </p>
          </div>
        </div>

        {/* Transport + seek */}
        <div className="flex min-w-0 flex-col items-center gap-2.5">
          <div className="flex items-center gap-4">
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
