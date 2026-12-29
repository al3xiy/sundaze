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
  /** `sundaze://cover/<id>` when an album cover image exists next to the file. */
  coverUrl: string | null
}

export interface ImportResult {
  added: number
  /** MP3 files that were already in the library. */
  skipped: number
  /** Explicitly dropped files that are not MP3s. */
  ignored: number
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

export interface RemoveSongsResult {
  removed: number
}

/**
 * The entire surface the renderer can reach in the main process.
 * Everything else (files, SQLite, protocol streaming) stays behind these calls.
 */
export interface WindowTheme {
  backgroundColor: string
  symbolColor: string
}

export interface SundazeApi {
  getAppInfo: () => Promise<AppInfo>
  /** Keeps the native window background and title-bar controls in sync with the active theme. */
  setWindowTheme: (theme: WindowTheme) => Promise<void>
  library: {
    list: () => Promise<Song[]>
    /** Opens a native file picker. Resolves to null when the dialog is cancelled. */
    addFiles: () => Promise<ImportResult | null>
    /** Opens a native folder picker. Resolves to null when the dialog is cancelled. */
    addFolder: () => Promise<ImportResult | null>
    /**
     * Indexes MP3 files or folders dropped onto the window. The preload turns
     * DOM File objects into real paths via Electron's webUtils, so no paths
     * ever need to be read from the page.
     */
    importDropped: (files: readonly unknown[]) => Promise<ImportResult>
    /** Removes songs from the library database (and playlists). Files stay on disk. */
    remove: (input: { songIds: number[] }) => Promise<RemoveSongsResult>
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
