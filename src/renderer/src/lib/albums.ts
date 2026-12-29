import type { Song } from "@shared/types"

import { displayAlbum, displayArtist } from "@/lib/format"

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

/**
 * Groups the library into albums by (album title, artist). Tracks inside an
 * album are ordered by their MP3 track number, then title. Albums are derived
 * from the library snapshot, so no extra database table is needed.
 */
export function buildAlbums(songs: Song[]): Album[] {
  const groups = new Map<
    string,
    { title: string; artist: string; songs: Song[]; coverUrl: string | null }
  >()

  for (const song of songs) {
    const albumKey = (song.album?.trim() || "Unknown album").toLowerCase()
    const artistKey = (song.artist?.trim() || "Unknown artist").toLowerCase()
    const id = `${encodeURIComponent(albumKey)}::${encodeURIComponent(artistKey)}`

    let group = groups.get(id)
    if (!group) {
      group = {
        title: displayAlbum(song.album),
        artist: displayArtist(song.artist),
        songs: [],
        coverUrl: null,
      }
      groups.set(id, group)
    }
    group.songs.push(song)
    if (!group.coverUrl && song.coverUrl) {
      group.coverUrl = song.coverUrl
    }
  }

  const albums: Album[] = []
  for (const [id, group] of groups) {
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
      id,
      title: group.title,
      artist: group.artist,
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
