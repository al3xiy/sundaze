import { existsSync } from "node:fs"
import { readdir, stat } from "node:fs/promises"
import { basename, dirname, extname, join, resolve } from "node:path"
import { asc, eq, inArray, sql } from "drizzle-orm"
import { parseFile } from "music-metadata"
import { coverImageUrl } from "../../shared/media"
import type { ImportResult, RemoveSongsResult, Song } from "../../shared/types"
import type { DatabaseHandle } from "../db"
import { songs, type SongRow } from "../db/schema"
import { findAlbumCoverPath } from "./covers"

/** Linux file pickers can return `.MP3` just as often as `.mp3`. */
export function isMp3Path(filePath: string): boolean {
  return extname(filePath).toLowerCase() === ".mp3"
}

export function toSong(
  row: SongRow,
  coverCache: Map<string, string | null> = new Map()
): Song {
  const directory = dirname(row.path)
  const cacheKey = `${directory}\u0000${row.album ?? ""}`
  let coverPath = coverCache.get(cacheKey)
  if (coverPath === undefined) {
    coverPath = findAlbumCoverPath(directory, row.album)
    coverCache.set(cacheKey, coverPath)
  }

  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album,
    durationSeconds: row.durationSeconds,
    trackNumber: row.trackNumber,
    filename: row.filename,
    missing: !existsSync(row.path),
    coverUrl: coverPath ? coverImageUrl(row.id) : null,
    favorite: Boolean(row.favorite),
  }
}

export function listSongs(database: DatabaseHandle): Song[] {
  const rows = database.db
    .select()
    .from(songs)
    .orderBy(
      sql`${songs.title} collate nocase`,
      sql`coalesce(${songs.artist}, '') collate nocase`,
      asc(songs.id)
    )
    .all()

  const coverCache = new Map<string, string | null>()
  return rows.map((row) => toSong(row, coverCache))
}

/**
 * Removes songs from the library database. Playlist memberships are removed
 * via the foreign-key cascade. Files on disk are never touched.
 */
export function removeSongs(
  database: DatabaseHandle,
  songIds: number[]
): RemoveSongsResult {
  const uniqueIds = [...new Set(songIds)]
  if (uniqueIds.length === 0) {
    return { removed: 0 }
  }
  const result = database.db
    .delete(songs)
    .where(inArray(songs.id, uniqueIds))
    .run()
  return { removed: result.changes }
}

export function setSongFavorite(
  database: DatabaseHandle,
  songId: number,
  favorite: boolean
): { favorite: boolean } {
  const result = database.db
    .update(songs)
    .set({
      favorite,
      favoritedAt: favorite ? new Date() : null,
    })
    .where(eq(songs.id, songId))
    .run()

  if (result.changes === 0) {
    throw new Error("That song is no longer in your library.")
  }
  return { favorite }
}

function cleanTag(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function fallbackTitle(filePath: string): string {
  const filename = basename(filePath)
  const extension = extname(filename)
  const stem = filename.slice(0, filename.length - extension.length).trim()
  return stem.length > 0 ? stem : filename
}

type ImportOutcome = "added" | "skipped" | "failed"

// Non-MP3 inputs handed directly to importMp3Paths are reported as `ignored`.

async function importSingleFile(
  database: DatabaseHandle,
  filePath: string
): Promise<ImportOutcome> {
  if (!isMp3Path(filePath)) {
    return "skipped"
  }

  try {
    const fileStat = await stat(filePath)
    if (!fileStat.isFile()) {
      return "skipped"
    }

    const metadata = await parseFile(filePath, {
      duration: true,
      skipCovers: true,
    })

    const title = cleanTag(metadata.common.title) ?? fallbackTitle(filePath)
    const artist = cleanTag(metadata.common.getArtist())
    const album = cleanTag(metadata.common.album)
    const rawDuration = metadata.format.duration
    const durationSeconds =
      typeof rawDuration === "number" &&
      Number.isFinite(rawDuration) &&
      rawDuration > 0
        ? rawDuration
        : 0
    const rawTrack = metadata.common.trackNumber
    const trackNumber =
      typeof rawTrack === "number" && Number.isFinite(rawTrack) && rawTrack > 0
        ? Math.trunc(rawTrack)
        : null

    const insertResult = database.db
      .insert(songs)
      .values({
        path: filePath,
        filename: basename(filePath),
        title,
        artist,
        album,
        durationSeconds,
        trackNumber,
        addedAt: new Date(),
      })
      .onConflictDoNothing({ target: songs.path })
      .run()

    return insertResult.changes > 0 ? "added" : "skipped"
  } catch (error) {
    console.warn(`[library] could not import ${filePath}:`, error)
    return "failed"
  }
}

interface ScanErrors {
  count: number
}

async function collectMp3Files(
  directory: string,
  errors: ScanErrors
): Promise<string[]> {
  let entries
  try {
    entries = await readdir(directory, { withFileTypes: true })
  } catch (error) {
    console.warn(`[library] could not read folder ${directory}:`, error)
    errors.count += 1
    return []
  }

  const found: string[] = []
  const subdirectories: string[] = []

  for (const entry of entries) {
    const fullPath = join(directory, entry.name)

    if (entry.isDirectory()) {
      subdirectories.push(fullPath)
      continue
    }

    if (entry.isFile()) {
      if (isMp3Path(entry.name)) {
        found.push(fullPath)
      }
      continue
    }

    if (entry.isSymbolicLink() && isMp3Path(entry.name)) {
      try {
        const targetStat = await stat(fullPath)
        if (targetStat.isFile()) {
          found.push(fullPath)
        }
      } catch {
        // Broken symlinks are simply ignored.
      }
    }
  }

  for (const subdirectory of subdirectories) {
    found.push(...(await collectMp3Files(subdirectory, errors)))
  }

  return found
}

/**
 * Indexes one or more files/folders. Paths are stored in place — files are
 * never copied. Folder scans are recursive and match `.mp3` case-insensitively.
 */
export async function importMp3Paths(
  database: DatabaseHandle,
  paths: string[]
): Promise<ImportResult> {
  const result: ImportResult = { added: 0, skipped: 0, ignored: 0, failed: 0 }
  const scanErrors: ScanErrors = { count: 0 }
  const candidates: string[] = []

  for (const inputPath of paths) {
    const absolutePath = resolve(inputPath)
    let pathStat
    try {
      pathStat = await stat(absolutePath)
    } catch (error) {
      console.warn(`[library] could not inspect ${absolutePath}:`, error)
      result.failed += 1
      continue
    }

    if (pathStat.isDirectory()) {
      candidates.push(...(await collectMp3Files(absolutePath, scanErrors)))
    } else if (pathStat.isFile()) {
      if (isMp3Path(absolutePath)) {
        candidates.push(absolutePath)
      } else {
        result.ignored += 1
      }
    } else {
      result.ignored += 1
    }
  }

  result.failed += scanErrors.count

  const uniqueCandidates = [...new Set(candidates)]

  for (const candidate of uniqueCandidates) {
    const outcome = await importSingleFile(database, candidate)
    result[outcome] += 1
  }

  return result
}
