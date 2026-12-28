import { asc, sql } from "drizzle-orm"
import type { Song } from "../../shared/types"
import type { DatabaseHandle } from "../db"
import { songs, type SongRow } from "../db/schema"

export function toSong(row: SongRow): Song {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album,
    durationSeconds: row.durationSeconds,
    trackNumber: row.trackNumber,
    filename: row.filename,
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

  return rows.map(toSong)
}
