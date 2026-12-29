import { createReadStream, statSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { dirname } from "node:path"
import { Readable } from "node:stream"
import { eq } from "drizzle-orm"
import { protocol } from "electron"
import { MEDIA_SCHEME } from "../shared/media"
import type { DatabaseHandle } from "./db"
import { songs } from "./db/schema"
import { coverContentType, findAlbumCoverPath } from "./library/covers"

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
 * `sundaze://cover/<songId>` returns the album cover image sitting next to a
 * library song's MP3 file. Only directories belonging to library songs are
 * checked, and only recognised image files (jpg/jpeg/png/webp) are served.
 */
async function serveCover(
  database: DatabaseHandle,
  songId: number,
  method: string
): Promise<Response> {
  const song = database.db
    .select({ path: songs.path, album: songs.album })
    .from(songs)
    .where(eq(songs.id, songId))
    .get()

  if (!song) {
    return textResponse(404, "Not found")
  }

  const coverPath = findAlbumCoverPath(dirname(song.path), song.album)
  if (!coverPath) {
    return textResponse(404, "Not found")
  }

  try {
    const data = await readFile(coverPath)
    const headers = {
      "content-type": coverContentType(coverPath),
      "content-length": String(data.byteLength),
      "cache-control": "no-cache",
    }
    if (method === "HEAD") {
      return new Response(null, { status: 200, headers })
    }
    return new Response(new Uint8Array(data), { status: 200, headers })
  } catch {
    return textResponse(404, "Not found")
  }
}

/**
 * `sundaze://track/<songId>` streams a library MP3 with byte-range support so
 * the <audio> element can seek, and `sundaze://cover/<songId>` serves album
 * cover art. Only ids that exist in the library database are served.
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

    const idMatch = /^\/(\d+)$/.exec(url.pathname)
    if (!idMatch) {
      return textResponse(404, "Not found")
    }

    const songId = Number(idMatch[1])
    if (!Number.isSafeInteger(songId) || songId <= 0) {
      return textResponse(404, "Not found")
    }

    if (url.hostname === "cover") {
      return serveCover(database, songId, request.method)
    }

    if (url.hostname !== "track") {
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
