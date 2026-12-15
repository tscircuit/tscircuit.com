export type PreviewVisibility = {
  is_private?: boolean | null
  public_dist_enabled?: boolean
}

// Preview URLs are package data. Never forward a session to an arbitrary URL.
export function getPrivatePreviewUrl(
  src: string | undefined,
  pkg: PreviewVisibility | undefined,
  apiBaseUrl: string,
  origin: string,
): string | undefined {
  if (!src || !pkg?.is_private) return
  try {
    const endpoint = new URL(
      `${apiBaseUrl.replace(/\/$/, "")}/package_files/view`,
      origin,
    )
    const image = new URL(src, origin)
    if (
      image.origin !== endpoint.origin ||
      image.pathname !== endpoint.pathname ||
      image.username ||
      image.password ||
      (pkg.public_dist_enabled &&
        image.searchParams.get("file_path")?.startsWith("dist/"))
    )
      return

    endpoint.search = image.search
    return endpoint.href
  } catch {
    return
  }
}
