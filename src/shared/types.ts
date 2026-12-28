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
}

/**
 * The entire surface the renderer can reach in the main process.
 * Everything else (files, SQLite, protocol streaming) stays behind these calls.
 */
export interface SundazeApi {
  getAppInfo: () => Promise<AppInfo>
  library: {
    list: () => Promise<Song[]>
  }
}
