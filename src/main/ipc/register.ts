import { app } from "electron"
import { IPC_CHANNELS } from "../../shared/channels"
import type { AppInfo } from "../../shared/types"
import { noInputSchema } from "../../shared/validation"
import type { DatabaseHandle } from "../db"
import { listSongs } from "../library/service"
import { registerHandler } from "./handle"

function getAppInfo(): AppInfo {
  return {
    name: "Sundaze",
    version: app.getVersion(),
    platform: process.platform,
  }
}

export function registerIpcHandlers(database: DatabaseHandle): void {
  registerHandler(IPC_CHANNELS.appInfo, noInputSchema, () => getAppInfo())
  registerHandler(IPC_CHANNELS.libraryList, noInputSchema, () =>
    listSongs(database)
  )
}
