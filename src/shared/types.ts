export interface AppInfo {
  name: "Sundaze"
  version: string
  platform: string
}

export interface Song {
  id: number
  title: string
  artist: string | null
  album: string | null
  durationSeconds: number
  trackNumber: number | null
  filename: string
  /** True when the file is no longer present on disk. */
  missing: boolean
}

export interface ImportResult {
  added: number
  skipped: number
  failed: number
}

export interface Playlist {
  id: number
  name: string
  songCount: number
}

export interface PlaylistDetail {
  id: number
  name: string
  songs: Song[]
}

export interface AddSongResult {
  added: boolean
}

/**
 * The entire surface the renderer can reach in the main process.
 * Everything else (files, SQLite, protocol streaming) stays behind these calls.
 */
export interface SundazeApi {
  getAppInfo: () => Promise<AppInfo>
  library: {
    list: () => Promise<Song[]>
    /** Opens a native file picker. Resolves to null when the dialog is cancelled. */
    addFiles: () => Promise<ImportResult | null>
    /** Opens a native folder picker. Resolves to null when the dialog is cancelled. */
    addFolder: () => Promise<ImportResult | null>
  }
  playlists: {
    list: () => Promise<Playlist[]>
    get: (input: { id: number }) => Promise<PlaylistDetail | null>
    create: (input: { name: string }) => Promise<Playlist>
    rename: (input: { id: number; name: string }) => Promise<Playlist>
    remove: (input: { id: number }) => Promise<void>
    addSong: (input: {
      playlistId: number
      songId: number
    }) => Promise<AddSongResult>
    removeSong: (input: { playlistId: number; songId: number }) => Promise<void>
  }
}
