import { getPackageFileArtifactPaths } from "./package-file-artifacts"

export const normalizePreviewPath = (path: string) =>
  path
    .trim()
    .replace(/\\/g, "/")
    .replace(/^(?:\.\/|\/)+/, "")
    .replace(/\/{2,}/g, "/")

export function getPreviewCircuitFiles<T extends { file_path: string }>(
  files: T[] = [],
): T[] {
  return files
    .filter((file) => {
      const path = normalizePreviewPath(file.file_path)
      return (
        !path.startsWith("node_modules/") &&
        !path.includes("/node_modules/") &&
        /(?:^|\/)circuit\.json(?:\.gz)?$|(?:^|\/)[^/]+\.circuit\.json(?:\.gz)?$/i.test(
          path,
        )
      )
    })
    .sort((a, b) =>
      normalizePreviewPath(a.file_path).localeCompare(
        normalizePreviewPath(b.file_path),
      ),
    )
}

export function getDefaultPreviewFilePath(
  files: { file_path: string }[],
  componentPath?: string,
): string | undefined {
  if (componentPath) {
    return getPackageFileArtifactPaths(componentPath, files).circuitJsonPath
  }
  return ["dist/circuit.json", "dist/index/circuit.json"].find((path) =>
    files.some((file) => normalizePreviewPath(file.file_path) === path),
  )
}
