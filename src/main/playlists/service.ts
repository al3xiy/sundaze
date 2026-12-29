import { and, asc, eq, ne, sql } from "drizzle-orm"
import type {
  AddSongResult,
  Playlist,
  PlaylistDetail,
} from "../../shared/types"
import type { DatabaseHandle } from "../db"
import { playlistSongs, playlists, songs } from "../db/schema"
import { toSong } from "../library/service"

const MAX_PLAYLIST_NAME_LENGTH = 60

function normalizePlaylistName(name: string): string {
  const trimmed = name.trim()
  if (trimmed.length === 0) {
    throw new Error("Playlist name can't be empty.")
  }
  if (trimmed.length > MAX_PLAYLIST_NAME_LENGTH) {
    throw new Error(
      `Playlist names can be at most ${MAX_PLAYLIST_NAME_LENGTH} characters.`
    )
  }
  return trimmed
}

function assertNameAvailable(
  database: DatabaseHandle,
  name: string,
  excludeId?: number
): void {
  const conditions =
    excludeId === undefined
      ? sql`lower(${playlists.name}) = lower(${name})`
      : and(
          sql`lower(${playlists.name}) = lower(${name})`,
          ne(playlists.id, excludeId)
        )

  const existing = database.db
    .select({ id: playlists.id })
    .from(playlists)
    .where(conditions)
    .get()

  if (existing) {
    throw new Error(`A playlist called "${name}" already exists.`)
  }
}

function playlistSongCount(
  database: DatabaseHandle,
  playlistId: number
): number {
  const row = database.db
    .select({ count: sql<number>`count(*)` })
    .from(playlistSongs)
    .where(eq(playlistSongs.playlistId, playlistId))
    .get()
  return Number(row?.count ?? 0)
}

export function listPlaylists(database: DatabaseHandle): Playlist[] {
  const rows = database.db
    .select({
      id: playlists.id,
      name: playlists.name,
      songCount: sql<number>`count(${playlistSongs.songId})`,
    })
    .from(playlists)
    .leftJoin(playlistSongs, eq(playlistSongs.playlistId, playlists.id))
    .groupBy(playlists.id, playlists.name)
    .orderBy(sql`${playlists.name} collate nocase`, asc(playlists.id))
    .all()

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    songCount: Number(row.songCount),
  }))
}

export function getPlaylist(
  database: DatabaseHandle,
  playlistId: number
): PlaylistDetail | null {
  const playlist = database.db
    .select({ id: playlists.id, name: playlists.name })
    .from(playlists)
    .where(eq(playlists.id, playlistId))
    .get()

  if (!playlist) {
    return null
  }

  const rows = database.db
    .select({ song: songs })
    .from(playlistSongs)
    .innerJoin(songs, eq(playlistSongs.songId, songs.id))
    .where(eq(playlistSongs.playlistId, playlistId))
    .orderBy(asc(playlistSongs.position), asc(playlistSongs.addedAt))
    .all()

  const coverCache = new Map<string, string | null>()
  return {
    id: playlist.id,
    name: playlist.name,
    songs: rows.map((row) => toSong(row.song, coverCache)),
  }
}

export function createPlaylist(
  database: DatabaseHandle,
  rawName: string
): Playlist {
  const name = normalizePlaylistName(rawName)
  assertNameAvailable(database, name)

  const now = new Date()
  const created = database.db
    .insert(playlists)
    .values({ name, createdAt: now, updatedAt: now })
    .returning({ id: playlists.id, name: playlists.name })
    .get()

  return { id: created.id, name: created.name, songCount: 0 }
}

export function renamePlaylist(
  database: DatabaseHandle,
  playlistId: number,
  rawName: string
): Playlist {
  const existing = database.db
    .select({ id: playlists.id })
    .from(playlists)
    .where(eq(playlists.id, playlistId))
    .get()

  if (!existing) {
    throw new Error("Playlist not found.")
  }

  const name = normalizePlaylistName(rawName)
  assertNameAvailable(database, name, playlistId)

  database.db
    .update(playlists)
    .set({ name, updatedAt: new Date() })
    .where(eq(playlists.id, playlistId))
    .run()

  return {
    id: playlistId,
    name,
    songCount: playlistSongCount(database, playlistId),
  }
}

export function deletePlaylist(
  database: DatabaseHandle,
  playlistId: number
): void {
  database.db.delete(playlists).where(eq(playlists.id, playlistId)).run()
}

export function addSongToPlaylist(
  database: DatabaseHandle,
  playlistId: number,
  songId: number
): AddSongResult {
  const playlist = database.db
    .select({ id: playlists.id })
    .from(playlists)
    .where(eq(playlists.id, playlistId))
    .get()

  if (!playlist) {
    throw new Error("Playlist not found.")
  }

  const song = database.db
    .select({ id: songs.id })
    .from(songs)
    .where(eq(songs.id, songId))
    .get()

  if (!song) {
    throw new Error("That song is no longer in your library.")
  }

  const existing = database.db
    .select({ songId: playlistSongs.songId })
    .from(playlistSongs)
    .where(
      and(
        eq(playlistSongs.playlistId, playlistId),
        eq(playlistSongs.songId, songId)
      )
    )
    .get()

  if (existing) {
    return { added: false }
  }

  const positionRow = database.db
    .select({
      nextPosition: sql<number>`coalesce(max(${playlistSongs.position}), -1) + 1`,
    })
    .from(playlistSongs)
    .where(eq(playlistSongs.playlistId, playlistId))
    .get()
  const position = Number(positionRow?.nextPosition ?? 0)
  const now = new Date()

  database.db
    .insert(playlistSongs)
    .values({ playlistId, songId, position, addedAt: now })
    .run()
  database.db
    .update(playlists)
    .set({ updatedAt: now })
    .where(eq(playlists.id, playlistId))
    .run()

  return { added: true }
}

export function removeSongFromPlaylist(
  database: DatabaseHandle,
  playlistId: number,
  songId: number
): void {
  const result = database.db
    .delete(playlistSongs)
    .where(
      and(
        eq(playlistSongs.playlistId, playlistId),
        eq(playlistSongs.songId, songId)
      )
    )
    .run()

  if (result.changes > 0) {
    database.db
      .update(playlists)
      .set({ updatedAt: new Date() })
      .where(eq(playlists.id, playlistId))
      .run()
  }
}
