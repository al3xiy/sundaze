import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { session } from "electron"

/**
 * Only the app's own renderer frame may talk to the main process.
 * In development that is the Vite dev server; in production it is the
 * bundled index.html loaded from disk.
 */
export function isTrustedRendererUrl(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl)
    const devRendererUrl = process.env.ELECTRON_RENDERER_URL

    if (devRendererUrl) {
      const dev = new URL(devRendererUrl)
      return url.protocol === dev.protocol && url.host === dev.host
    }

    if (url.protocol !== "file:") {
      return false
    }

    const expected = new URL(
      pathToFileURL(join(__dirname, "../renderer/index.html")).toString()
    )
    return (
      decodeURIComponent(url.pathname) === decodeURIComponent(expected.pathname)
    )
  } catch {
    return false
  }
}

/**
 * Sundaze is an offline app. Outside of the Vite dev server (needed for HMR),
 * every http(s) and websocket request from the renderer is cancelled.
 */
export function installNetworkGuard(): void {
  const devRendererUrl = process.env.ELECTRON_RENDERER_URL
  const dev = devRendererUrl ? new URL(devRendererUrl) : null

  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    let url: URL
    try {
      url = new URL(details.url)
    } catch {
      callback({ cancel: true })
      return
    }

    const isRemote =
      url.protocol === "http:" ||
      url.protocol === "https:" ||
      url.protocol === "ws:" ||
      url.protocol === "wss:"

    if (!isRemote) {
      callback({})
      return
    }

    const isDevServerAsset =
      dev !== null &&
      (url.protocol === "http:" || url.protocol === "ws:") &&
      url.hostname === dev.hostname &&
      url.port === dev.port

    callback(isDevServerAsset ? {} : { cancel: true })
  })
}
