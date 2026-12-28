/**
 * Single source of truth for IPC channel names.
 * Kept dependency-free so the sandboxed preload can import it safely.
 */
export const IPC_CHANNELS = {
  appInfo: "sundaze:app:info",
  libraryList: "sundaze:library:list",
} as const

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]
