import { useEffect } from "react"
import {
  RiDeleteBinLine,
  RiEditLine,
  RiLoader4Line,
  RiPlayListAddLine,
  RiPlayListLine,
} from "@remixicon/react"
import type { Song } from "@shared/types"

import { SongTable } from "@/components/library/SongTable"
import { Button } from "@/components/ui/button"
import { formatTotalDuration, getErrorMessage, pluralize } from "@/lib/format"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore } from "@/stores/useUiStore"

interface PlaylistViewProps {
  playlistId: number
}

export function PlaylistView({ playlistId }: PlaylistViewProps) {
  const activePlaylist = usePlaylistStore((state) => state.activePlaylist)
  const activePlaylistId = usePlaylistStore((state) => state.activePlaylistId)
  const activeStatus = usePlaylistStore((state) => state.activeStatus)
  const loadPlaylist = usePlaylistStore((state) => state.loadPlaylist)
  const removeSong = usePlaylistStore((state) => state.removeSong)
  const playQueue = usePlayerStore((state) => state.playQueue)
  const setView = useUiStore((state) => state.setView)
  const openPlaylistDialog = useUiStore((state) => state.openPlaylistDialog)
  const openAddSongs = useUiStore((state) => state.openAddSongs)
  const push = useToastStore((state) => state.push)

  useEffect(() => {
    void loadPlaylist(playlistId)
  }, [playlistId, loadPlaylist])

  const detail = activePlaylist?.id === playlistId ? activePlaylist : null

  if (!detail) {
    const isLoading =
      activePlaylistId !== playlistId ||
      activeStatus === "idle" ||
      activeStatus === "loading"

    return (
      <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-[62px] pb-4 xl:px-14">
        <section className="animate-rise relative flex min-h-[320px] flex-1 flex-col items-center justify-center rounded-[30px] border border-white/80 bg-white/55 px-8 py-8 text-center shadow-[0_1px_1px_rgba(23,22,20,0.03),0_36px_70px_-48px_rgba(23,22,20,0.28)] backdrop-blur-sm">
          {isLoading ? (
            <>
              <RiLoader4Line
                aria-hidden="true"
                className="size-6 animate-spin text-muted-ink"
              />
              <p className="mt-4 text-[12px] font-light tracking-[0.12em] text-muted-ink uppercase">
                Opening playlist
              </p>
            </>
          ) : (
            <>
              <h2 className="font-display text-[34px] leading-none font-extralight tracking-[-0.035em] text-ink">
                Playlist not found.
              </h2>
              <p className="mt-3 max-w-[320px] text-[13px] leading-relaxed font-light text-muted-ink">
                It may have been deleted. Your songs are still safe in the
                library.
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mt-6"
                onClick={() => setView({ type: "library" })}
              >
                Back to Library
              </Button>
            </>
          )}
        </section>
      </div>
    )
  }

  const totalDuration = detail.songs.reduce(
    (total, song) => total + (song.missing ? 0 : song.durationSeconds),
    0
  )
  const titleSize =
    detail.name.length > 34
      ? "text-[42px] leading-[0.95]"
      : detail.name.length > 20
        ? "text-[54px] leading-[0.92]"
        : "text-[68px] leading-[0.88]"

  const handleRemove = async (song: Song) => {
    try {
      await removeSong(playlistId, song.id)
      push(`Removed "${song.title}" from "${detail.name}".`, "info")
    } catch (error) {
      push(getErrorMessage(error), "error")
    }
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-[62px] pb-4 xl:px-14">
      <header className="animate-rise flex items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
            <span className="h-px w-7 bg-ink/20" />
            Playlist
          </p>
          <h1
            className={`mt-3.5 font-display font-extralight tracking-[-0.05em] text-balance break-words text-ink ${titleSize}`}
          >
            {detail.name}
          </h1>
          <p className="mt-3.5 text-[13.5px] leading-[1.6] font-light tracking-[0.005em] text-muted-ink">
            {detail.songs.length} {pluralize(detail.songs.length, "song")}
            {detail.songs.length > 0
              ? ` · ${formatTotalDuration(totalDuration)}`
              : ""}
          </p>
        </div>

        <div className="mb-0.5 flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={() => openPlaylistDialog({ mode: "rename", playlistId })}
            aria-label="Rename playlist"
            title="Rename playlist"
          >
            <RiEditLine className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => openPlaylistDialog({ mode: "delete", playlistId })}
            aria-label="Delete playlist"
            title="Delete playlist"
            className="hover:bg-destructive/10 hover:text-destructive"
          >
            <RiDeleteBinLine className="size-4" />
          </Button>
          <Button
            type="button"
            onClick={() => openAddSongs(playlistId)}
            title="Add songs from your library"
          >
            <RiPlayListAddLine className="size-4" />
            Add songs
          </Button>
        </div>
      </header>

      <div
        className="animate-rise mt-6 flex items-baseline justify-between border-b border-line pb-2.5"
        style={{ animationDelay: "90ms" }}
      >
        <span className="text-[10px] font-medium tracking-[0.26em] text-muted-ink uppercase">
          Songs
        </span>
        <span className="text-[11.5px] font-light tracking-[0.03em] text-faint tabular-nums">
          {detail.songs.length} {pluralize(detail.songs.length, "track")}
          {detail.songs.length > 0
            ? ` · ${formatTotalDuration(totalDuration)}`
            : ""}
        </span>
      </div>

      {detail.songs.length > 0 ? (
        <section
          className="animate-rise relative mt-[18px] overflow-hidden rounded-[30px] border border-white/80 bg-white/55 shadow-[0_1px_1px_rgba(23,22,20,0.03),0_36px_70px_-48px_rgba(23,22,20,0.28)] backdrop-blur-sm"
          style={{ animationDelay: "170ms" }}
        >
          <SongTable
            songs={detail.songs}
            playlistId={playlistId}
            onPlay={(index) => playQueue(detail.songs, index)}
            onRemove={(song) => void handleRemove(song)}
          />
        </section>
      ) : (
        <section
          className="animate-rise relative mt-[18px] flex min-h-[280px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[30px] border border-white/80 bg-white/55 px-8 py-5 text-center shadow-[0_1px_1px_rgba(23,22,20,0.03),0_36px_70px_-48px_rgba(23,22,20,0.28)] backdrop-blur-sm"
          style={{ animationDelay: "170ms" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 size-[400px] -translate-x-1/2 -translate-y-[62%] rounded-full bg-[radial-gradient(circle,rgba(244,207,151,0.24)_0%,rgba(244,207,151,0)_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
          />

          <div
            aria-hidden="true"
            className="relative grid size-[112px] shrink-0 place-items-center"
          >
            <div className="absolute inset-0 rounded-full border border-white/85 bg-white/40 shadow-[0_24px_50px_-32px_rgba(23,22,20,0.38),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-sm" />
            <div className="absolute inset-[9px] rounded-full border border-ink/[0.045]" />
            <div className="relative grid size-[62px] place-items-center rounded-[22px] border border-white/70 bg-[linear-gradient(145deg,#f9ecd8_0%,#f0cf9f_55%,#e6ab6f_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_18px_30px_-18px_rgba(201,111,56,0.6)]">
              <RiPlayListLine className="size-[24px] text-ink/55" />
            </div>
            <span className="absolute top-[22px] right-[16px] size-[6px] rounded-full bg-white/90 shadow-[0_2px_5px_rgba(23,22,20,0.1)]" />
          </div>

          <h2 className="relative mt-4 font-display text-[32px] leading-none font-extralight tracking-[-0.035em] text-ink">
            This playlist is quiet.
          </h2>
          <p className="relative mt-2.5 max-w-[380px] text-[13px] leading-[1.65] font-light tracking-[0.005em] text-muted-ink">
            Bring it to life with songs from your library — the files stay
            exactly where they are.
          </p>
          <Button
            type="button"
            className="relative mt-5"
            onClick={() => openAddSongs(playlistId)}
          >
            <RiPlayListAddLine className="size-4" />
            Add songs
          </Button>
        </section>
      )}
    </div>
  )
}
