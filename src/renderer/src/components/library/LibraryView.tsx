import {
  RiFileMusicLine,
  RiFolderMusicLine,
  RiLoader4Line,
} from "@remixicon/react"

import { SongTable } from "@/components/library/SongTable"
import { Button } from "@/components/ui/button"
import { formatTotalDuration, pluralize } from "@/lib/format"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"

function SunArtwork() {
  return (
    <div
      aria-hidden="true"
      className="relative grid size-[124px] shrink-0 place-items-center"
    >
      <div className="absolute inset-0 rounded-full border border-[var(--glass-border)] bg-card/50 shadow-[0_24px_50px_-32px_rgba(0,0,0,0.45),inset_0_1px_0_var(--glass-highlight)] backdrop-blur-sm" />
      <div className="absolute inset-[9px] rounded-full border border-ink/[0.07]" />
      <div className="sun-disc animate-sun relative size-[70px] rounded-full">
        <span className="absolute inset-[7px] rounded-full border border-white/25" />
        <span className="absolute top-[15%] left-[19%] h-[20%] w-[33%] rounded-full bg-white/40 blur-md" />
      </div>
      <span className="absolute top-[24px] right-[18px] size-[6px] rounded-full bg-[var(--glass-highlight)] shadow-[0_2px_5px_rgba(0,0,0,0.15)]" />
    </div>
  )
}

export function LibraryView() {
  const songs = useLibraryStore((state) => state.songs)
  const importing = useLibraryStore((state) => state.importing)
  const addFiles = useLibraryStore((state) => state.addFiles)
  const addFolder = useLibraryStore((state) => state.addFolder)
  const playQueue = usePlayerStore((state) => state.playQueue)

  const totalDuration = songs.reduce(
    (total, song) => total + (song.missing ? 0 : song.durationSeconds),
    0
  )
  const isBusy = importing !== null
  const hasSongs = songs.length > 0

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-[62px] pb-4 xl:px-14">
      <header className="animate-rise flex items-end justify-between gap-8">
        <div className="min-w-0">
          <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
            <span className="h-px w-7 bg-ink/20" />
            Your collection
          </p>
          <h1 className="mt-3.5 font-display text-[72px] leading-[0.88] font-extralight tracking-[-0.05em] text-ink">
            Library
          </h1>
          <p className="mt-3.5 max-w-[390px] text-[13.5px] leading-[1.6] font-light tracking-[0.005em] text-muted-ink">
            A quiet home for the music you keep close. It stays right here, on
            your computer.
          </p>
        </div>

        <div className="mb-0.5 flex shrink-0 items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            onClick={() => void addFolder()}
            disabled={isBusy}
            title="Add every MP3 inside a folder"
          >
            {importing === "folder" ? (
              <RiLoader4Line className="size-4 animate-spin" />
            ) : (
              <RiFolderMusicLine className="size-4" />
            )}
            {importing === "folder" ? "Adding…" : "Add folder"}
          </Button>
          <Button
            type="button"
            onClick={() => void addFiles()}
            disabled={isBusy}
            title="Add MP3 files"
          >
            {importing === "files" ? (
              <RiLoader4Line className="size-4 animate-spin" />
            ) : (
              <RiFileMusicLine className="size-4" />
            )}
            {importing === "files" ? "Adding…" : "Add files"}
          </Button>
        </div>
      </header>

      <div
        className="animate-rise mt-6 flex items-baseline justify-between border-b border-line pb-2.5"
        style={{ animationDelay: "90ms" }}
      >
        <span className="text-[10px] font-medium tracking-[0.26em] text-muted-ink uppercase">
          All songs
        </span>
        <span className="text-[11.5px] font-light tracking-[0.03em] text-faint tabular-nums">
          {songs.length} {pluralize(songs.length, "track")}
          {hasSongs ? ` · ${formatTotalDuration(totalDuration)}` : ""}
        </span>
      </div>

      {hasSongs ? (
        <section
          className="glass-panel animate-rise relative mt-[18px] overflow-hidden rounded-[30px]"
          style={{ animationDelay: "170ms" }}
        >
          <SongTable
            songs={songs}
            onPlay={(index) => playQueue(songs, index)}
          />
        </section>
      ) : (
        <section
          className="glass-panel animate-rise relative mt-[18px] flex min-h-[290px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[30px] px-8 py-5 text-center"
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

          <SunArtwork />

          <h2 className="relative mt-4 font-display text-[32px] leading-none font-extralight tracking-[-0.035em] text-ink">
            Nothing here yet.
          </h2>
          <p className="relative mt-2.5 max-w-[450px] text-[13px] leading-[1.65] font-light tracking-[0.005em] text-muted-ink">
            Add a few MP3s — or drag files and folders onto this window — and
            they&apos;ll settle in right here. Sundaze plays them from where
            they live; nothing is copied or sent anywhere.
          </p>

          <div className="relative mt-4 inline-flex items-center gap-2.5 rounded-full border border-line bg-card/70 px-4 py-1.5 text-[9.5px] font-medium tracking-[0.22em] text-muted-ink uppercase">
            <span className="size-1 rounded-full bg-sun" />
            MP3 · Local only
          </div>
        </section>
      )}
    </div>
  )
}
