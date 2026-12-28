import { contextBridge, ipcRenderer } from "electron"
import { IPC_CHANNELS } from "../shared/channels"
import type { SundazeApi } from "../shared/types"

function invoke<TResult>(channel: string, payload?: unknown): Promise<TResult> {
  return (
    payload === undefined
      ? ipcRenderer.invoke(channel)
      : ipcRenderer.invoke(channel, payload)
  ) as Promise<TResult>
}

/**
 * Small, typed bridge. The renderer never receives `ipcRenderer`, file paths
 * or Node.js primitives — only these purpose-built functions.
 */
const sundazeApi: SundazeApi = {
  getAppInfo: () => invoke(IPC_CHANNELS.appInfo),
  library: {
    list: () => invoke(IPC_CHANNELS.libraryList),
    addFiles: () => invoke(IPC_CHANNELS.libraryAddFiles),
    addFolder: () => invoke(IPC_CHANNELS.libraryAddFolder),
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
