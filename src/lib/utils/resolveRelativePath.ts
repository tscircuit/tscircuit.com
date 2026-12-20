/**
 * Resolves a relative file path to an absolute path based on the current file
 */
export const resolveRelativePath = (
  relativePath: string,
  currentFilePath: string,
): string => {
  if (!currentFilePath) return relativePath

  const currentDir = currentFilePath.includes("/")
    ? currentFilePath.substring(0, currentFilePath.lastIndexOf("/"))
    : ""

  if (
    relativePath === "." ||
    relativePath === ".." ||
    relativePath.startsWith("./") ||
    relativePath.startsWith("../")
  ) {
    const resolvedParts = currentDir.split("/").filter((p) => p !== "")
    const relativeParts = relativePath.split("/").filter((p) => p !== "")

    for (const part of relativeParts) {
      if (part === ".") {
        continue
      }
      if (part === "..") {
        if (resolvedParts.length > 0) {
          resolvedParts.pop()
        }
      } else {
        resolvedParts.push(part)
      }
    }

    return resolvedParts.join("/")
  }

  return relativePath
}
