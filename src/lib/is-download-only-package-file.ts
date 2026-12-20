export const DOWNLOAD_ONLY_PACKAGE_FILE_EXTENSIONS = new Set(["step", "stp"])

export function isDownloadOnlyPackageFile(filePath: string): boolean {
  const normalizedPath = filePath.trim().replaceAll("\\", "/")
  const basename = normalizedPath.split("/").pop() ?? ""
  const dotIndex = basename.lastIndexOf(".")

  if (dotIndex <= 0) return false

  const extension = basename.slice(dotIndex + 1).toLowerCase()
  return DOWNLOAD_ONLY_PACKAGE_FILE_EXTENSIONS.has(extension)
}
