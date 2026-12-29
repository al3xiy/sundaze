/**
 * Single source of truth for IPC channel names.
 * Kept dependency-free so the sandboxed preload can import it safely.
 */
export const IPC_CHANNELS = {
  appInfo: "sundaze:app:info",
  appSetWindowTheme: "sundaze:app:set-window-theme",
  windowMinimize: "sundaze:window:minimize",
  windowToggleMaximize: "sundaze:window:toggle-maximize",
  windowClose: "sundaze:window:close",
  windowIsMaximized: "sundaze:window:is-maximized",
  windowMaximizedChanged: "sundaze:window:maximized-changed",
  libraryList: "sundaze:library:list",
  libraryAddFiles: "sundaze:library:add-files",
  libraryAddFolder: "sundaze:library:add-folder",
  libraryImportPaths: "sundaze:library:import-paths",
  libraryRemoveSongs: "sundaze:library:remove-songs",
  librarySetFavorite: "sundaze:library:set-favorite",
  playlistsList: "sundaze:playlists:list",
  playlistsGet: "sundaze:playlists:get",
  playlistsCreate: "sundaze:playlists:create",
  playlistsRename: "sundaze:playlists:rename",
  playlistsRemove: "sundaze:playlists:remove",
  playlistsAddSong: "sundaze:playlists:add-song",
  playlistsRemoveSong: "sundaze:playlists:remove-song",
} as const

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]
