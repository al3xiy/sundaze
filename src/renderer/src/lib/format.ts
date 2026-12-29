export function formatTime(seconds: number): string {
  const safeSeconds =
    Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0
  const hours = Math.floor(safeSeconds / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const remainder = safeSeconds % 60

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
  }
  return `${minutes}:${String(remainder).padStart(2, "0")}`
}

export function formatTotalDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0 min"
  }

  const totalMinutes = Math.round(seconds / 60)
  if (totalMinutes < 1) {
    return "< 1 min"
  }

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours > 0) {
    return minutes > 0 ? `${hours} hr ${minutes} min` : `${hours} hr`
  }
  return `${totalMinutes} min`
}

export function displayArtist(artist: string | null): string {
  const trimmed = artist?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : "Unknown artist"
}

export function displayAlbum(album: string | null): string {
  const trimmed = album?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : "Unknown album"
}

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`
): string {
  return count === 1 ? singular : plural
}

/** Electron wraps thrown IPC errors; surface only the useful message. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const parts = error.message.split("Error: ")
    const last = parts[parts.length - 1]?.trim()
    return last && last.length > 0 ? last : "Something went wrong."
  }
  if (typeof error === "string" && error.trim().length > 0) {
    return error.trim()
  }
  return "Something went wrong."
}
