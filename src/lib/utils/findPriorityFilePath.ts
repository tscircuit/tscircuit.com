import { findTargetFile } from "./findTargetFile"

const normalizeFilePath = (path: string) =>
  path.trim().replace(/^\.\/+|^\/+/, "")

export const findPriorityFilePath = (
  files: { file_path: string }[],
  priorityFilePath?: string | null,
): string | null => {
  const trimmedPriority = priorityFilePath?.trim()
  if (trimmedPriority) {
    const exactMatch = files.find((f) => f.file_path === trimmedPriority)
    if (exactMatch) return exactMatch.file_path

    const normalizedPriority = normalizeFilePath(trimmedPriority)
    if (normalizedPriority) {
      const normalizedExactMatch = files.find(
        (f) => normalizeFilePath(f.file_path) === normalizedPriority,
      )
      if (normalizedExactMatch) return normalizedExactMatch.file_path

      const partialMatch = files.find((f) => {
        const normalizedCandidate = normalizeFilePath(f.file_path)
        if (!normalizedCandidate) return false
        return (
          normalizedCandidate.includes(normalizedPriority) ||
          normalizedPriority.includes(normalizedCandidate)
        )
      })
      if (partialMatch) return partialMatch.file_path
    }
  }

  // Only paths are available before file contents load. Reuse the editor's
  // default selection rules instead of relying on the API's file order.
  return (
    findTargetFile({
      files: files.map((file) => ({ path: file.file_path, content: "" })),
      filePathFromUrl: null,
    })?.path ?? null
  )
}
