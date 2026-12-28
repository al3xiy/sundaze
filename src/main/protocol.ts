import { protocol } from "electron"

/** Custom scheme used for streaming library tracks into the <audio> element. */
export const MEDIA_SCHEME = "sundaze"

/**
 * Must be called before `app.whenReady()`. `stream` and `supportFetchAPI` let
 * Chromium issue Range requests and consume a streaming Response.
 */
export function registerMediaSchemePrivileges(): void {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: MEDIA_SCHEME,
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        stream: true,
        corsEnabled: true,
      },
    },
  ])
}

/**
 * Scaffold handler. Library-backed streaming with Range support is wired up
 * together with the first playable track.
 */
export function registerMediaProtocol(): void {
  protocol.handle(MEDIA_SCHEME, () => {
    return new Response("Not found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    })
  })
}
