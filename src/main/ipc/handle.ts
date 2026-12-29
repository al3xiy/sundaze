import { ipcMain, type IpcMainInvokeEvent } from "electron"
import type { ZodType } from "zod"
import { isTrustedRendererUrl } from "../security"

function assertTrustedSender(event: IpcMainInvokeEvent, channel: string): void {
  const frameUrl = event.senderFrame?.url
  if (!frameUrl || !isTrustedRendererUrl(frameUrl)) {
    console.warn(`[ipc] blocked untrusted sender on ${channel}`)
    throw new Error("Untrusted sender")
  }
}

/**
 * Registers a typed IPC handler. Every payload is validated with Zod before
 * it reaches application code, and only the app's own renderer is accepted.
 */
export function registerHandler<TInput, TResult>(
  channel: string,
  schema: ZodType<TInput>,
  handler: (
    input: TInput,
    event: IpcMainInvokeEvent
  ) => TResult | Promise<TResult>
): void {
  ipcMain.removeHandler(channel)
  ipcMain.handle(channel, async (event, rawInput: unknown) => {
    assertTrustedSender(event, channel)

    const parsed = schema.safeParse(rawInput)
    if (!parsed.success) {
      console.warn(`[ipc] rejected invalid input on ${channel}`)
      throw new Error("Invalid request")
    }

    return handler(parsed.data, event)
  })
}
