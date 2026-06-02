function extractGDriveId(url: string): string | null {
  if (!url) return null
  const m = url.match(/\/file\/d\/([^/?#]+)/)
  if (m) return m[1]
  const m2 = url.match(/[?&]id=([^&]+)/)
  if (m2) return m2[1]
  return null
}

export function toDisplayImage(url: string): string {
  const id = extractGDriveId(url)
  if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w800`
  return url
}

export function toDirectDownload(url: string): string {
  const id = extractGDriveId(url)
  if (id) return `https://drive.google.com/uc?export=download&id=${id}`
  return url
}

export function toEmbedUrl(url: string): string {
  const id = extractGDriveId(url)
  // rm=minimal removes Google Drive's top toolbar/header for a cleaner embed
  if (id) return `https://drive.google.com/file/d/${id}/preview?rm=minimal`
  return url
}

// Returns a direct streaming URL for use with <video src="...">
// Uses drive.usercontent.google.com which streams the raw file without GDrive UI
export function toStreamUrl(url: string): string {
  if (!url) return ''
  const id = extractGDriveId(url)
  if (id) return `https://drive.usercontent.google.com/download?id=${id}&export=view&authuser=0`
  return url
}
