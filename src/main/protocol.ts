import { createReadStream, statSync } from "node:fs"
import { Readable } from "node:stream"
import { eq } from "drizzle-orm"
import { protocol } from "electron"
import type { DatabaseHandle } from "./db"
import { songs } from "./db/schema"

/** Custom scheme used for streaming library tracks into the <audio> element. */
export const MEDIA_SCHEME = "sundaze"

const MP3_CONTENT_TYPE = "audio/mpeg"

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

function textResponse(
  status: number,
  message: string,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(message, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  })
}

interface ByteRange {
  start: number
  end: number
}

function parseRangeHeader(
  header: string | null,
  size: number
): ByteRange | "invalid" | null {
  if (!header) {
    return null
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!match) {
    return "invalid"
  }

  const [, startText, endText] = match
  if (startText === "" && endText === "") {
    return "invalid"
  }

  if (startText === "") {
    const suffixLength = Number(endText)
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
      return "invalid"
    }
    if (size === 0) {
      return "invalid"
    }
    return {
      start: Math.max(size - suffixLength, 0),
      end: size - 1,
    }
  }

  const start = Number(startText)
  let end = endText === "" ? size - 1 : Number(endText)

  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= size ||
    end < start
  ) {
    return "invalid"
  }

  end = Math.min(end, size - 1)
  return { start, end }
}

/**
 * `sundaze://track/<songId>` streams a library MP3 with byte-range support so
 * the <audio> element can seek. Only ids that exist in the library database are
 * served, and files are read from their original location.
 */
export function registerMediaProtocol(database: DatabaseHandle): void {
  protocol.handle(MEDIA_SCHEME, async (request) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return textResponse(405, "Method not allowed", { allow: "GET, HEAD" })
    }

    let url: URL
    try {
      url = new URL(request.url)
    } catch {
      return textResponse(400, "Bad request")
    }

    if (url.hostname !== "track") {
      return textResponse(404, "Not found")
    }

    const idMatch = /^\/(\d+)$/.exec(url.pathname)
    if (!idMatch) {
      return textResponse(404, "Not found")
    }

    const songId = Number(idMatch[1])
    if (!Number.isSafeInteger(songId) || songId <= 0) {
      return textResponse(404, "Not found")
    }

    const song = database.db
      .select({ id: songs.id, path: songs.path })
      .from(songs)
      .where(eq(songs.id, songId))
      .get()

    if (!song) {
      return textResponse(404, "Not found")
    }

    let fileSize: number
    try {
      const fileStat = statSync(song.path)
      if (!fileStat.isFile()) {
        return textResponse(404, "Not found")
      }
      fileSize = fileStat.size
    } catch {
      return textResponse(404, "Not found")
    }

    const rangeHeader = request.headers.get("range")
    const parsedRange = parseRangeHeader(rangeHeader, fileSize)

    if (parsedRange === "invalid") {
      return textResponse(416, "Range not satisfiable", {
        "content-range": `bytes */${fileSize}`,
        "accept-ranges": "bytes",
      })
    }

    const baseHeaders: Record<string, string> = {
      "content-type": MP3_CONTENT_TYPE,
      "accept-ranges": "bytes",
      "cache-control": "no-store",
    }

    if (parsedRange === null) {
      const headers = {
        ...baseHeaders,
        "content-length": String(fileSize),
      }

      if (request.method === "HEAD" || fileSize === 0) {
        return new Response(null, { status: 200, headers })
      }

      const stream = createReadStream(song.path)
      return new Response(Readable.toWeb(stream), { status: 200, headers })
    }

    const { start, end } = parsedRange
    const headers = {
      ...baseHeaders,
      "content-length": String(end - start + 1),
      "content-range": `bytes ${start}-${end}/${fileSize}`,
    }

    if (request.method === "HEAD") {
      return new Response(null, { status: 206, headers })
    }

    const stream = createReadStream(song.path, { start, end })
    return new Response(Readable.toWeb(stream), { status: 206, headers })
  })
}
