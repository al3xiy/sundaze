import {
  RiMusicLine,
  RiPlayFill,
  RiSkipBackFill,
  RiSkipForwardFill,
  RiVolumeUpLine,
} from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"

/**
 * Persistent bottom player. In the scaffold the controls are deliberately
 * disabled until playback is wired up in the next step.
 */
export function PlayerDock() {
  return (
    <footer className="relative z-20 flex h-[104px] shrink-0 items-center border-t border-line bg-white/55 px-8 backdrop-blur-2xl">
      <div className="grid w-full grid-cols-[minmax(190px,1fr)_minmax(320px,1.5fr)_minmax(150px,1fr)] items-center gap-6">
        {/* Now playing */}
        <div className="flex min-w-0 items-center gap-4">
          <div className="relative grid size-[56px] shrink-0 place-items-center overflow-hidden rounded-[18px] border border-white/70 bg-[linear-gradient(145deg,#efebe4_0%,#e2ddd4_55%,#d6d0c6_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_12px_24px_-16px_rgba(23,22,20,0.35)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_22%,rgba(255,255,255,0.5),transparent_55%)]" />
            <RiMusicLine className="relative size-[20px] text-ink/30" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-[17px] leading-tight font-light tracking-[-0.01em] text-ink/65">
              Not playing
            </p>
            <p className="mt-1 truncate text-[11.5px] font-light tracking-[0.01em] text-faint">
              Choose a song from your library
            </p>
          </div>
        </div>

        {/* Transport + seek */}
        <div className="flex min-w-0 flex-col items-center gap-2.5">
          <div className="flex items-center gap-5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label="Previous song"
              className="size-9 text-ink/40 disabled:opacity-100"
            >
              <RiSkipBackFill className="size-[17px]" />
            </Button>
            <Button
              type="button"
              variant="default"
              size="icon"
              disabled
              aria-label="Play"
              className="size-11 bg-ink/15 text-white/75 shadow-none disabled:opacity-100"
            >
              <RiPlayFill className="size-[17px] translate-x-px" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label="Next song"
              className="size-9 text-ink/40 disabled:opacity-100"
            >
              <RiSkipForwardFill className="size-[17px]" />
            </Button>
          </div>
          <div className="flex w-full max-w-[520px] items-center gap-3">
            <span className="w-7 text-right text-[10.5px] font-light text-faint tabular-nums">
              0:00
            </span>
            <Slider
              aria-label="Seek"
              defaultValue={[0]}
              max={100}
              step={1}
              disabled
              className="flex-1"
            />
            <span className="w-7 text-[10.5px] font-light text-faint tabular-nums">
              0:00
            </span>
          </div>
        </div>

        {/* Volume */}
        <div className="flex items-center justify-end gap-3 text-ink/45">
          <RiVolumeUpLine className="size-[18px] shrink-0" />
          <Slider
            aria-label="Volume"
            defaultValue={[65]}
            max={100}
            step={1}
            disabled
            className="w-[104px]"
          />
        </div>
      </div>
    </footer>
  )
}
