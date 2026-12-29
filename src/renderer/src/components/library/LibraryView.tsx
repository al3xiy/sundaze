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
      <div className="absolute inset-0 rounded-full border border-white/85 bg-white/40 shadow-[0_24px_50px_-32px_rgba(23,22,20,0.38),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-sm" />
      <div className="absolute inset-[9px] rounded-full border border-ink/[0.045]" />
      <div className="animate-sun relative size-[70px] rounded-full bg-[radial-gradient(circle_at_32%_26%,rgba(255,248,230,0.95)_0%,rgba(255,224,170,0.85)_22%,transparent_46%),radial-gradient(circle_at_50%_55%,#f4c074_0%,#eda353_48%,#de8343_78%,#c96f38_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-14px_20px_rgba(160,72,25,0.22),0_22px_34px_-16px_rgba(201,111,56,0.55)]">
        <span className="absolute inset-[7px] rounded-full border border-white/25" />
        <span className="absolute top-[15%] left-[19%] h-[20%] w-[33%] rounded-full bg-white/45 blur-md" />
      </div>
      <span className="absolute top-[24px] right-[18px] size-[6px] rounded-full bg-white/90 shadow-[0_2px_5px_rgba(23,22,20,0.1)]" />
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
          className="animate-rise relative mt-[18px] overflow-hidden rounded-[30px] border border-white/80 bg-white/55 shadow-[0_1px_1px_rgba(23,22,20,0.03),0_36px_70px_-48px_rgba(23,22,20,0.28)] backdrop-blur-sm"
          style={{ animationDelay: "170ms" }}
        >
          <SongTable
            songs={songs}
            onPlay={(index) => playQueue(songs, index)}
          />
        </section>
      ) : (
        <section
          className="animate-rise relative mt-[18px] flex min-h-[290px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[30px] border border-white/80 bg-white/55 px-8 py-5 text-center shadow-[0_1px_1px_rgba(23,22,20,0.03),0_36px_70px_-48px_rgba(23,22,20,0.28)] backdrop-blur-sm"
          style={{ animationDelay: "170ms" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 size-[400px] -translate-x-1/2 -translate-y-[62%] rounded-full bg-[radial-gradient(circle,rgba(244,207,151,0.26)_0%,rgba(244,207,151,0)_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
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

          <div className="relative mt-4 inline-flex items-center gap-2.5 rounded-full border border-line bg-white/70 px-4 py-1.5 text-[9.5px] font-medium tracking-[0.22em] text-muted-ink uppercase">
            <span className="size-1 rounded-full bg-sun" />
            MP3 · Local only
          </div>
        </section>
      )}
    </div>
  )
}
