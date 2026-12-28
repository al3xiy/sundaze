import { contextBridge, ipcRenderer } from "electron"
import { IPC_CHANNELS } from "../shared/channels"
import type { SundazeApi } from "../shared/types"

function invoke<TResult>(
  channel: string,
  ...args: unknown[]
): Promise<TResult> {
  return ipcRenderer.invoke(channel, ...args) as Promise<TResult>
}

/**
 * Small, typed bridge. The renderer never receives `ipcRenderer`, file paths
 * or Node.js primitives — only these purpose-built functions.
 */
const sundazeApi: SundazeApi = {
  getAppInfo: () => invoke(IPC_CHANNELS.appInfo),
  library: {
    list: () => invoke(IPC_CHANNELS.libraryList),
  },
}

contextBridge.exposeInMainWorld("sundaze", Object.freeze(sundazeApi))
