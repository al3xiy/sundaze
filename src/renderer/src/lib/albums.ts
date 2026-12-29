import type { Song } from "@shared/types"

import { displayAlbum } from "@/lib/format"

export interface Album {
  id: string
  title: string
  artist: string
  songs: Song[]
  trackCount: number
  durationSeconds: number
  /** `sundaze://cover/<id>` from the first song in the album with cover art. */
  coverUrl: string | null
}

const UNKNOWN_ALBUM = "Unknown album"
const UNKNOWN_ARTIST = "Unknown artist"

function normalizeAlbumKey(album: string | null): string {
  const normalized = (album?.trim() || UNKNOWN_ALBUM)
    .toLowerCase()
    .replace(/\s+/g, " ")
  return normalized.length > 0 ? normalized : UNKNOWN_ALBUM.toLowerCase()
}

/** First credited artist before separators like "feat.", "&" or ",". */
function primaryArtist(artist: string): string {
  const [primary] = artist.split(
    /\s*(?:,|&|;|\/|\bfeat\.?\b|\bft\.?\b|\bwith\b|\bvs\.?\b)\s*/i
  )
  const trimmed = primary?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : artist.trim()
}

function topEntry(counts: Map<string, number>): [string, number] | null {
  let best: [string, number] | null = null
  for (const entry of counts) {
    if (
      best === null ||
      entry[1] > best[1] ||
      (entry[1] === best[1] && entry[0].localeCompare(best[0]) < 0)
    ) {
      best = entry
    }
  }
  return best
}

/**
 * Picks a sensible album artist without an album-artist tag:
 *  - one artist credited on at least half the tracks → that artist
 *  - otherwise, one lead artist (before feat./&/,) on at least half → that artist
 *  - otherwise → "Various Artists" (compilations)
 *
 * This is what keeps compilation albums from splitting into one album per
 * track artist.
 */
function resolveAlbumArtist(songs: Song[]): string {
  const fullCounts = new Map<string, number>()
  const leadCounts = new Map<string, number>()
  let knownArtists = 0

  for (const song of songs) {
    const artist = song.artist?.trim()
    if (!artist) {
      continue
    }
    knownArtists += 1
    fullCounts.set(artist, (fullCounts.get(artist) ?? 0) + 1)
    const lead = primaryArtist(artist)
    leadCounts.set(lead, (leadCounts.get(lead) ?? 0) + 1)
  }

  if (knownArtists === 0) {
    return UNKNOWN_ARTIST
  }

  const topFull = topEntry(fullCounts)
  if (topFull && topFull[1] / knownArtists >= 0.5) {
    return topFull[0]
  }

  const topLead = topEntry(leadCounts)
  if (topLead && topLead[1] / knownArtists >= 0.5) {
    return topLead[0]
  }

  return "Various Artists"
}

/**
 * Groups the library into albums by album title only (normalized,
 * case-insensitive). Track artists are kept per song, so compilations and
 * albums with featured artists stay together as one album. Tracks are ordered
 * by MP3 track number, then title.
 */
export function buildAlbums(songs: Song[]): Album[] {
  const groups = new Map<
    string,
    { title: string; songs: Song[]; coverUrl: string | null }
  >()

  for (const song of songs) {
    const albumKey = normalizeAlbumKey(song.album)
    let group = groups.get(albumKey)
    if (!group) {
      group = {
        title: displayAlbum(song.album),
        songs: [],
        coverUrl: null,
      }
      groups.set(albumKey, group)
    }
    group.songs.push(song)
    if (!group.coverUrl && song.coverUrl) {
      group.coverUrl = song.coverUrl
    }
  }

  const albums: Album[] = []
  for (const [albumKey, group] of groups) {
    const orderedSongs = [...group.songs].sort((a, b) => {
      const aTrack = a.trackNumber ?? Number.MAX_SAFE_INTEGER
      const bTrack = b.trackNumber ?? Number.MAX_SAFE_INTEGER
      if (aTrack !== bTrack) {
        return aTrack - bTrack
      }
      return a.title.localeCompare(b.title, undefined, {
        numeric: true,
        sensitivity: "base",
      })
    })

    albums.push({
      id: encodeURIComponent(albumKey),
      title: group.title,
      artist: resolveAlbumArtist(group.songs),
      songs: orderedSongs,
      trackCount: orderedSongs.length,
      durationSeconds: orderedSongs.reduce(
        (total, song) => total + (song.missing ? 0 : song.durationSeconds),
        0
      ),
      coverUrl: group.coverUrl,
    })
  }

  return albums.sort(
    (a, b) =>
      a.title.localeCompare(b.title, undefined, {
        numeric: true,
        sensitivity: "base",
      }) ||
      a.artist.localeCompare(b.artist, undefined, {
        sensitivity: "base",
      })
  )
}

export function findAlbum(albums: Album[], albumId: string): Album | null {
  return albums.find((album) => album.id === albumId) ?? null
}
