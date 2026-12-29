import { contextBridge, ipcRenderer, webUtils } from "electron"
import { IPC_CHANNELS } from "../shared/channels"
import type { ImportResult, SundazeApi } from "../shared/types"

function invoke<TResult>(channel: string, payload?: unknown): Promise<TResult> {
  return (
    payload === undefined
      ? ipcRenderer.invoke(channel)
      : ipcRenderer.invoke(channel, payload)
  ) as Promise<TResult>
}

type ElectronFile = Parameters<typeof webUtils.getPathForFile>[0]

/**
 * Converts DOM File objects from a drag-and-drop into real filesystem paths
 * inside the preload. The page never sees the paths themselves.
 */
function filePathsFromDrop(files: readonly unknown[]): string[] {
  const paths: string[] = []
  for (const file of files) {
    try {
      const filePath = webUtils.getPathForFile(file as ElectronFile)
      if (typeof filePath === "string" && filePath.length > 0) {
        paths.push(filePath)
      }
    } catch {
      // Ignore entries that are not backed by a real file on disk.
    }
  }
  return paths
}

/**
 * Small, typed bridge. The renderer never receives `ipcRenderer`, file paths
 * or Node.js primitives — only these purpose-built functions.
 */
const sundazeApi: SundazeApi = {
  getAppInfo: () => invoke(IPC_CHANNELS.appInfo),
  setWindowTheme: (theme) => invoke(IPC_CHANNELS.appSetWindowTheme, theme),
  library: {
    list: () => invoke(IPC_CHANNELS.libraryList),
    addFiles: () => invoke(IPC_CHANNELS.libraryAddFiles),
    addFolder: () => invoke(IPC_CHANNELS.libraryAddFolder),
    importDropped: async (files): Promise<ImportResult> => {
      const paths = filePathsFromDrop(files)
      if (paths.length === 0) {
        return { added: 0, skipped: 0, ignored: 0, failed: 0 }
      }
      return invoke(IPC_CHANNELS.libraryImportPaths, { paths })
    },
    remove: (input) => invoke(IPC_CHANNELS.libraryRemoveSongs, input),
  },
  playlists: {
    list: () => invoke(IPC_CHANNELS.playlistsList),
    get: (input) => invoke(IPC_CHANNELS.playlistsGet, input),
    create: (input) => invoke(IPC_CHANNELS.playlistsCreate, input),
    rename: (input) => invoke(IPC_CHANNELS.playlistsRename, input),
    remove: (input) => invoke(IPC_CHANNELS.playlistsRemove, input),
    addSong: (input) => invoke(IPC_CHANNELS.playlistsAddSong, input),
    removeSong: (input) => invoke(IPC_CHANNELS.playlistsRemoveSong, input),
  },
}

contextBridge.exposeInMainWorld("sundaze", Object.freeze(sundazeApi))
