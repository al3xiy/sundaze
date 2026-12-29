import { useRef, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { getErrorMessage } from "@/lib/format"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlaylistStore } from "@/stores/usePlaylistStore"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore, type PlaylistDialog } from "@/stores/useUiStore"

type NameDialogState = Extract<PlaylistDialog, { mode: "create" | "rename" }>

export function PlaylistDialogs() {
  const dialog = useUiStore((state) => state.playlistDialog)

  if (!dialog) {
    return null
  }

  if (dialog.mode === "delete") {
    return (
      <DeletePlaylistDialog
        key={`delete-${dialog.playlistId}`}
        playlistId={dialog.playlistId}
      />
    )
  }

  return (
    <PlaylistNameDialog
      key={
        dialog.mode === "rename"
          ? `rename-${dialog.playlistId}`
          : `create-${dialog.addSongId ?? "blank"}`
      }
      dialog={dialog}
    />
  )
}

function PlaylistNameDialog({ dialog }: { dialog: NameDialogState }) {
  const closePlaylistDialog = useUiStore((state) => state.closePlaylistDialog)
  const setView = useUiStore((state) => state.setView)
  const playlists = usePlaylistStore((state) => state.playlists)
  const activePlaylist = usePlaylistStore((state) => state.activePlaylist)
  const createPlaylist = usePlaylistStore((state) => state.createPlaylist)
  const renamePlaylist = usePlaylistStore((state) => state.renamePlaylist)
  const addSong = usePlaylistStore((state) => state.addSong)
  const push = useToastStore((state) => state.push)

  const editingPlaylist =
    dialog.mode === "rename"
      ? (playlists.find((playlist) => playlist.id === dialog.playlistId) ??
        (activePlaylist?.id === dialog.playlistId
          ? {
              id: activePlaylist.id,
              name: activePlaylist.name,
              songCount: activePlaylist.songs.length,
            }
          : undefined))
      : undefined

  const [name, setName] = useState(editingPlaylist?.name ?? "")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isCreate = dialog.mode === "create"

  const handleOpenChange = (open: boolean) => {
    if (!open && !submitting) {
      closePlaylistDialog()
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) {
      return
    }

    const trimmed = name.trim()
    if (trimmed.length === 0) {
      setError("Give your playlist a name.")
      return
    }
    if (trimmed.length > 60) {
      setError("Playlist names can be at most 60 characters.")
      return
    }

    const targetId = dialog.mode === "rename" ? dialog.playlistId : undefined
    const duplicate = playlists.some(
      (playlist) =>
        playlist.id !== targetId &&
        playlist.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (duplicate) {
      setError(`A playlist called "${trimmed}" already exists.`)
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      if (dialog.mode === "create") {
        const playlist = await createPlaylist(trimmed)

        if (dialog.addSongId !== undefined) {
          const songId = dialog.addSongId
          const song = useLibraryStore
            .getState()
            .songs.find((item) => item.id === songId)
          try {
            await addSong(playlist.id, songId)
            push(
              song
                ? `Created "${playlist.name}" and added "${song.title}".`
                : `Created playlist "${playlist.name}".`,
              "success"
            )
          } catch (addError) {
            push(
              `Created "${playlist.name}", but the song couldn't be added: ${getErrorMessage(addError)}`,
              "error"
            )
          }
          closePlaylistDialog()
        } else {
          push(`Created playlist "${playlist.name}".`, "success")
          closePlaylistDialog()
          setView({ type: "playlist", playlistId: playlist.id })
        }
      } else {
        await renamePlaylist(dialog.playlistId, trimmed)
        push("Playlist renamed.", "success")
        closePlaylistDialog()
      }
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          inputRef.current?.focus()
          inputRef.current?.select()
        }}
      >
        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="grid gap-6"
        >
          <DialogHeader className="pr-8">
            <DialogTitle>
              {isCreate ? "New playlist" : "Rename playlist"}
            </DialogTitle>
            <DialogDescription>
              {isCreate
                ? "Name it something that feels right. You can change it any time."
                : "Give this playlist a new name."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-2.5">
            <label
              htmlFor="playlist-name"
              className="text-[10px] font-medium tracking-[0.24em] text-muted-ink uppercase"
            >
              Name
            </label>
            <Input
              ref={inputRef}
              id="playlist-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (error) {
                  setError(null)
                }
              }}
              maxLength={60}
              placeholder="e.g. Sunday morning"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "playlist-name-error" : undefined}
            />
            {error ? (
              <p
                id="playlist-name-error"
                role="alert"
                className="text-[12px] leading-relaxed font-light text-destructive"
              >
                {error}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={closePlaylistDialog}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Saving…"
                : isCreate
                  ? "Create playlist"
                  : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeletePlaylistDialog({ playlistId }: { playlistId: number }) {
  const closePlaylistDialog = useUiStore((state) => state.closePlaylistDialog)
  const setView = useUiStore((state) => state.setView)
  const playlist = usePlaylistStore((state) =>
    state.playlists.find((item) => item.id === playlistId)
  )
  const activePlaylist = usePlaylistStore((state) => state.activePlaylist)
  const deletePlaylist = usePlaylistStore((state) => state.deletePlaylist)
  const push = useToastStore((state) => state.push)
  const [submitting, setSubmitting] = useState(false)

  const name =
    playlist?.name ??
    (activePlaylist?.id === playlistId ? activePlaylist.name : "this playlist")

  const handleDelete = async () => {
    if (submitting) {
      return
    }
    setSubmitting(true)
    try {
      await deletePlaylist(playlistId)
      const currentView = useUiStore.getState().view
      if (
        currentView.type === "playlist" &&
        currentView.playlistId === playlistId
      ) {
        setView({ type: "library" })
      }
      push(`Deleted playlist "${name}".`, "info")
      closePlaylistDialog()
    } catch (error) {
      push(getErrorMessage(error), "error")
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) {
          closePlaylistDialog()
        }
      }}
    >
      <DialogContent>
        <DialogHeader className="pr-8">
          <DialogTitle>Delete this playlist?</DialogTitle>
          <DialogDescription>
            &ldquo;{name}&rdquo; will be removed from Sundaze. Your songs stay
            safe in your library.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={closePlaylistDialog}
            disabled={submitting}
          >
            Keep it
          </Button>
          <Button
            type="button"
            onClick={() => void handleDelete()}
            disabled={submitting}
            className="bg-destructive text-destructive-foreground shadow-[0_1px_1px_rgba(0,0,0,0.12),0_14px_30px_-18px_rgba(0,0,0,0.55)] hover:brightness-105 focus-visible:ring-destructive/25"
          >
            {submitting ? "Deleting…" : "Delete playlist"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
