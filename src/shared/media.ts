/** Custom scheme used for library audio streams and album cover images. */
export const MEDIA_SCHEME = "sundaze"

export function trackStreamUrl(songId: number): string {
  return `${MEDIA_SCHEME}://track/${songId}`
}

export function coverImageUrl(songId: number): string {
  return `${MEDIA_SCHEME}://cover/${songId}`
}
