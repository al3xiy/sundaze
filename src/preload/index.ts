import {
  contextBridge,
  ipcRenderer,
  webUtils,
  type IpcRendererEvent,
} from "electron"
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
  windowControls: Object.freeze({
    minimize: () => invoke<void>(IPC_CHANNELS.windowMinimize),
    toggleMaximize: () => invoke<boolean>(IPC_CHANNELS.windowToggleMaximize),
    close: () => invoke<void>(IPC_CHANNELS.windowClose),
    isMaximized: () => invoke<boolean>(IPC_CHANNELS.windowIsMaximized),
    onMaximizedChange: (listener: (maximized: boolean) => void) => {
      const wrapped = (_event: IpcRendererEvent, maximized: boolean) => {
        listener(Boolean(maximized))
      }
      ipcRenderer.on(IPC_CHANNELS.windowMaximizedChanged, wrapped)
      return () => {
        ipcRenderer.removeListener(IPC_CHANNELS.windowMaximizedChanged, wrapped)
      }
    },
  }),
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
    setFavorite: (input) => invoke(IPC_CHANNELS.librarySetFavorite, input),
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
