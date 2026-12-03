import { z } from "zod"
import type { PowerReferencePackage } from "./catalog"
const requirements = z
  .object({
    inputMinVolts: z.number().positive(),
    inputMaxVolts: z.number().positive(),
    outputVolts: z.number().positive(),
    maxLoadAmps: z.number().positive(),
  })
  .refine((limits) => limits.inputMinVolts <= limits.inputMaxVolts)
export const powerReferenceMetadataSchema = z.object({
  version: z.literal(1),
  id: z.string().regex(/^[a-z0-9-]+$/),
  chip: z.string().min(1),
  datasheetUrl: z.string().url(),
  sourceUrl: z.string().url(),
  repository: z.object({ url: z.string().url(), path: z.string() }).optional(),
  inputMinVolts: z.number().positive(),
  inputMaxVolts: z.number().positive(),
  outputVolts: z.number().positive(),
  maxLoadAmps: z.number().positive(),
  configurations: z
    .array(
      requirements.and(
        z.object({
          values: z.record(
            z.union([z.number().finite(), z.string(), z.boolean()]),
          ),
          sourcePath: z
            .string()
            .regex(/^dist\/[a-z0-9-]+\/index\.tsx$/)
            .optional(),
          circuitJsonPath: z
            .string()
            .regex(/^dist\/[a-z0-9-]+\/circuit\.json$/),
        }),
      ),
    )
    .min(1),
})
const catalogSchema = z.object({
  version: z.literal(1),
  packages: z
    .array(
      powerReferenceMetadataSchema.omit({ version: true }).extend({
        name: z.string().regex(/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+$/),
        rootUrl: z
          .string()
          .regex(/^\/power-designer\/packages\/[a-z0-9-]+$/)
          .optional(),
        releaseId: z.union([
          z.string().uuid(),
          z.string().regex(/^[a-f0-9]{64}$/),
        ]),
      }),
    )
    .min(1),
})
export function parsePowerReferenceCatalog(
  catalog: unknown,
): PowerReferencePackage[] {
  const { packages } = catalogSchema.parse(catalog)
  if (new Set(packages.map((pkg) => pkg.id)).size !== packages.length)
    throw new Error("Duplicate reference package")
  return packages
}

export function getPowerReferenceUrl({
  id,
  file,
  search,
}: { id: string; file?: string; search: string }) {
  const params = new URLSearchParams(search)
  params.set("design", id)
  params.delete("package_release_id")
  if (file) params.set("preview_file", file)
  else params.delete("preview_file")
  return `/power-designer?${params}`
}
