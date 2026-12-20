/** Resolve package-local images against the Markdown file, not the page URL. */
export function resolveMarkdownImageUrl(
  src: string | undefined,
  {
    packageReleaseId,
    filePath = "README.md",
    apiBaseUrl,
  }: {
    packageReleaseId?: string
    filePath?: string
    apiBaseUrl: string
  },
): string | undefined {
  const trimmedSrc = src?.trim()
  if (
    !trimmedSrc ||
    !packageReleaseId ||
    /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(trimmedSrc)
  ) {
    return src
  }

  try {
    const normalizedFilePath = filePath.replace(/^\/+/, "")
    const basePath = normalizedFilePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")
    const image = new URL(trimmedSrc, `https://package.invalid/${basePath}`)
    if (image.origin !== "https://package.invalid") {
      return src
    }
    const params = new URLSearchParams({
      package_release_id: packageReleaseId,
      file_path: decodeURIComponent(image.pathname.slice(1)),
    })
    return `${apiBaseUrl.replace(/\/$/, "")}/package_files/download?${params}${image.hash}`
  } catch {
    return src
  }
}
