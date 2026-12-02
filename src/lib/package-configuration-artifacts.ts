import { z } from "zod"
import {
  parsePreviewParameterManifest,
  previewParameterManifestSchema,
} from "./package-preview-parameters"

export type PackageConfigurationArtifactSource = {
  rootUrl: string
  releaseId: string
}
const path = z
  .string()
  .regex(/^(?:dist\/|index\.tsx$)(?!.*(?:\.\.|\\|[?#]))[a-zA-Z0-9_./-]*$/)
export const packageConfigurationSnapshotSchema = z.object({
  name: z.string().min(1),
  releaseId: z.string().min(1),
  files: z.array(z.object({ file_path: path, package_file_id: path })),
  manifest: previewParameterManifestSchema,
  sources: z.record(path),
})

export async function loadPackageConfigurationSnapshot(
  source: PackageConfigurationArtifactSource,
  signal?: AbortSignal,
) {
  const response = await fetch(`${source.rootUrl}/release.json`, { signal })
  if (!response.ok) throw new Error("Unable to load reference package")
  const snapshot = packageConfigurationSnapshotSchema.parse(
    await response.json(),
  )
  if (snapshot.releaseId !== source.releaseId)
    throw new Error("Reference package revision changed; reload the catalog")
  const manifest = parsePreviewParameterManifest({
    manifest: snapshot.manifest,
    files: snapshot.files,
  })
  const paths = new Set(snapshot.files.map((file) => file.file_path))
  if (
    snapshot.files.some((file) => file.file_path !== file.package_file_id) ||
    manifest.variants.some(
      (variant) => !paths.has(snapshot.sources[variant.circuitJsonPath]),
    )
  )
    throw new Error("Reference package source artifacts are missing")
  return { ...snapshot, manifest }
}
