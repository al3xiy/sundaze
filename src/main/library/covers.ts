import { readdirSync } from "node:fs"
import { extname, join } from "node:path"

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"])

const COVER_NAME_SCORES: ReadonlyArray<{ pattern: RegExp; score: number }> = [
  { pattern: /^cover\.(jpe?g|png|webp)$/i, score: 100 },
  { pattern: /^folder\.(jpe?g|png|webp)$/i, score: 95 },
  { pattern: /^front\.(jpe?g|png|webp)$/i, score: 90 },
  { pattern: /^album\.(jpe?g|png|webp)$/i, score: 85 },
  { pattern: /^albumart\.(jpe?g|png|webp)$/i, score: 80 },
  { pattern: /^artwork\.(jpe?g|png|webp)$/i, score: 75 },
  { pattern: /^folderart\.(jpe?g|png|webp)$/i, score: 70 },
]

function scoreImageName(filename: string, album: string | null): number | null {
  const extension = extname(filename).toLowerCase()
  if (!IMAGE_EXTENSIONS.has(extension)) {
    return null
  }

  // Slightly prefer JPEG when several equally-named candidates exist.
  const formatBonus = extension === ".jpg" || extension === ".jpeg" ? 5 : 0

  for (const { pattern, score } of COVER_NAME_SCORES) {
    if (pattern.test(filename)) {
      return score + formatBonus
    }
  }

  // Also accept a file named after the album, e.g. "WUNNA.jpg".
  if (album) {
    const normalizedAlbum = album
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
    const baseName = filename
      .slice(0, filename.length - extension.length)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()

    if (
      normalizedAlbum.length > 0 &&
      (baseName === normalizedAlbum ||
        baseName === `${normalizedAlbum} cover` ||
        baseName === `${normalizedAlbum} album art`)
    ) {
      return 65 + formatBonus
    }
  }

  return null
}

/**
 * Finds the album cover image that sits next to a song's MP3 file.
 * Recognises case-insensitive cover/folder/front/album/artwork names and
 * album-title matches, and falls back to the sole image in the folder.
 * Returns null when no suitable cover exists.
 */
export function findAlbumCoverPath(
  directory: string,
  album: string | null
): string | null {
  let entries
  try {
    entries = readdirSync(directory, { withFileTypes: true })
  } catch {
    return null
  }

  const imageEntries = entries.filter(
    (entry) =>
      entry.isFile() && IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase())
  )

  if (imageEntries.length === 0) {
    return null
  }

  const scored = imageEntries
    .map((entry) => ({
      path: join(directory, entry.name),
      name: entry.name,
      score: scoreImageName(entry.name, album),
    }))
    .filter(
      (entry): entry is { path: string; name: string; score: number } =>
        entry.score !== null
    )

  if (scored.length > 0) {
    scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    return scored[0].path
  }

  // A folder with exactly one image file and no cover-like name is still
  // almost certainly an album cover (e.g. "art-8f2c.jpg").
  if (imageEntries.length === 1) {
    return join(directory, imageEntries[0].name)
  }

  return null
}

export function coverContentType(filePath: string): string {
  switch (extname(filePath).toLowerCase()) {
    case ".png":
      return "image/png"
    case ".webp":
      return "image/webp"
    default:
      return "image/jpeg"
  }
}
