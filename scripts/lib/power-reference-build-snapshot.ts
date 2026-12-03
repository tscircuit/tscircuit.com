import { z } from "zod"
import { previewParameterManifestSchema } from "../../src/lib/package-preview-parameters"

const path = z
  .string()
  .regex(/^(?:dist\/|index\.tsx$)(?!.*(?:\.\.|\\|[?#]))[a-zA-Z0-9_./-]*$/)
export const powerReferenceBuildSnapshotSchema = z.object({
  name: z.string().min(1),
  releaseId: z.string().min(1),
  files: z.array(z.object({ file_path: path, package_file_id: path })),
  manifest: previewParameterManifestSchema,
  sources: z.record(path),
})
