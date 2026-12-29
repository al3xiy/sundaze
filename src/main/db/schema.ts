import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core"

export const songs = sqliteTable(
  "songs",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    path: text("path").notNull(),
    filename: text("filename").notNull(),
    title: text("title").notNull(),
    artist: text("artist"),
    album: text("album"),
    durationSeconds: real("duration_seconds").notNull().default(0),
    trackNumber: integer("track_number"),
    favorite: integer("favorite", { mode: "boolean" }).notNull().default(false),
    favoritedAt: integer("favorited_at", { mode: "timestamp_ms" }),
    addedAt: integer("added_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [uniqueIndex("songs_path_unique").on(table.path)]
)

export const playlists = sqliteTable("playlists", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const playlistSongs = sqliteTable(
  "playlist_songs",
  {
    playlistId: integer("playlist_id")
      .notNull()
      .references(() => playlists.id, { onDelete: "cascade" }),
    songId: integer("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    addedAt: integer("added_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.playlistId, table.songId] }),
    index("playlist_songs_playlist_position_idx").on(
      table.playlistId,
      table.position
    ),
    index("playlist_songs_song_idx").on(table.songId),
  ]
)

export type SongRow = typeof songs.$inferSelect
export type NewSongRow = typeof songs.$inferInsert
export type PlaylistRow = typeof playlists.$inferSelect
export type PlaylistSongRow = typeof playlistSongs.$inferSelect
