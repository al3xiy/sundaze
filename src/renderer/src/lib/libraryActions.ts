import { getErrorMessage, pluralize } from "@/lib/format"
import { useLibraryStore } from "@/stores/useLibraryStore"
import { usePlayerStore } from "@/stores/usePlayerStore"
import { useToastStore } from "@/stores/useToastStore"

/**
 * Removes songs from the Sundaze library and playback queue. The original
 * files on disk are never modified or deleted.
 */
export async function removeSongsFromLibrary(
  songIds: number[],
  successMessage?: string
): Promise<boolean> {
  const uniqueIds = [...new Set(songIds)]
  if (uniqueIds.length === 0) {
    return false
  }

  try {
    const removed = await useLibraryStore.getState().removeSongs(uniqueIds)
    usePlayerStore.getState().removeSongsFromQueue(uniqueIds)

    if (removed > 0) {
      const message =
        successMessage ??
        `Removed ${removed} ${pluralize(removed, "song")} from your library. Files stay on disk.`
      useToastStore.getState().push(message, "info")
    }
    return true
  } catch (error) {
    useToastStore.getState().push(getErrorMessage(error), "error")
    return false
  }
}
