import { app, BrowserWindow, dialog } from "electron"
import { IPC_CHANNELS } from "../../shared/channels"
import type { AppInfo, ImportResult } from "../../shared/types"
import {
  createPlaylistInputSchema,
  idInputSchema,
  importPathsInputSchema,
  noInputSchema,
  playlistSongInputSchema,
  removeSongsInputSchema,
  renamePlaylistInputSchema,
  setFavoriteInputSchema,
  windowThemeInputSchema,
} from "../../shared/validation"
import type { DatabaseHandle } from "../db"
import {
  importMp3Paths,
  listSongs,
  removeSongs,
  setSongFavorite,
} from "../library/service"
import {
  addSongToPlaylist,
  createPlaylist,
  deletePlaylist,
  getPlaylist,
  listPlaylists,
  removeSongFromPlaylist,
  renamePlaylist,
} from "../playlists/service"
import { registerHandler } from "./handle"

function getAppInfo(): AppInfo {
  return {
    name: "Sundaze",
    version: app.getVersion(),
    platform: process.platform,
  }
}

async function showPickerDialog(
  options: Electron.OpenDialogOptions
): Promise<string[] | null> {
  const focusedWindow = BrowserWindow.getFocusedWindow()
  const result = focusedWindow
    ? await dialog.showOpenDialog(focusedWindow, options)
    : await dialog.showOpenDialog(options)

  if (result.canceled || result.filePaths.length === 0) {
    return null
  }
  return result.filePaths
}

async function addFiles(
  database: DatabaseHandle
): Promise<ImportResult | null> {
  const paths = await showPickerDialog({
    title: "Add music files",
    buttonLabel: "Add music",
    properties: ["openFile", "multiSelections"],
    filters: [{ name: "MP3 audio", extensions: ["mp3", "MP3"] }],
  })
  if (!paths) {
    return null
  }
  return importMp3Paths(database, paths)
}

async function addFolder(
  database: DatabaseHandle
): Promise<ImportResult | null> {
  const paths = await showPickerDialog({
    title: "Add a music folder",
    buttonLabel: "Add folder",
    properties: ["openDirectory"],
  })
  if (!paths) {
    return null
  }
  return importMp3Paths(database, paths)
}

export function registerIpcHandlers(database: DatabaseHandle): void {
  registerHandler(IPC_CHANNELS.appInfo, noInputSchema, () => getAppInfo())
  registerHandler(
    IPC_CHANNELS.appSetWindowTheme,
    windowThemeInputSchema,
    ({ backgroundColor }, event) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (!window || window.isDestroyed()) {
        return
      }
      window.setBackgroundColor(backgroundColor)
    }
  )

  registerHandler(
    IPC_CHANNELS.windowMinimize,
    noInputSchema,
    (_input, event) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (window && !window.isDestroyed()) {
        window.minimize()
      }
    }
  )
  registerHandler(
    IPC_CHANNELS.windowToggleMaximize,
    noInputSchema,
    (_input, event) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      if (!window || window.isDestroyed()) {
        return false
      }
      if (window.isMaximized()) {
        window.unmaximize()
        return false
      }
      window.maximize()
      return true
    }
  )
  registerHandler(IPC_CHANNELS.windowClose, noInputSchema, (_input, event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    if (window && !window.isDestroyed()) {
      window.close()
    }
  })
  registerHandler(
    IPC_CHANNELS.windowIsMaximized,
    noInputSchema,
    (_input, event) => {
      const window = BrowserWindow.fromWebContents(event.sender)
      return window && !window.isDestroyed() ? window.isMaximized() : false
    }
  )

  registerHandler(IPC_CHANNELS.libraryList, noInputSchema, () =>
    listSongs(database)
  )
  registerHandler(IPC_CHANNELS.libraryAddFiles, noInputSchema, () =>
    addFiles(database)
  )
  registerHandler(IPC_CHANNELS.libraryAddFolder, noInputSchema, () =>
    addFolder(database)
  )
  registerHandler(
    IPC_CHANNELS.libraryImportPaths,
    importPathsInputSchema,
    ({ paths }) => importMp3Paths(database, paths)
  )
  registerHandler(
    IPC_CHANNELS.libraryRemoveSongs,
    removeSongsInputSchema,
    ({ songIds }) => removeSongs(database, songIds)
  )
  registerHandler(
    IPC_CHANNELS.librarySetFavorite,
    setFavoriteInputSchema,
    ({ songId, favorite }) => setSongFavorite(database, songId, favorite)
  )

  registerHandler(IPC_CHANNELS.playlistsList, noInputSchema, () =>
    listPlaylists(database)
  )
  registerHandler(IPC_CHANNELS.playlistsGet, idInputSchema, ({ id }) =>
    getPlaylist(database, id)
  )
  registerHandler(
    IPC_CHANNELS.playlistsCreate,
    createPlaylistInputSchema,
    ({ name }) => createPlaylist(database, name)
  )
  registerHandler(
    IPC_CHANNELS.playlistsRename,
    renamePlaylistInputSchema,
    ({ id, name }) => renamePlaylist(database, id, name)
  )
  registerHandler(IPC_CHANNELS.playlistsRemove, idInputSchema, ({ id }) => {
    deletePlaylist(database, id)
  })
  registerHandler(
    IPC_CHANNELS.playlistsAddSong,
    playlistSongInputSchema,
    ({ playlistId, songId }) => addSongToPlaylist(database, playlistId, songId)
  )
  registerHandler(
    IPC_CHANNELS.playlistsRemoveSong,
    playlistSongInputSchema,
    ({ playlistId, songId }) => {
      removeSongFromPlaylist(database, playlistId, songId)
    }
  )
}
