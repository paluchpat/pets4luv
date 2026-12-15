/** The URL stays stable across visits and changes if an editor replaces the photo. */
export function photoURL(url: string, updatedAt?: string | null): string {
  if (!updatedAt) return url
  const version = Date.parse(updatedAt)
  if (!Number.isFinite(version)) return url
  return url + (url.includes('?') ? '&' : '?') + 'v=' + version
}
