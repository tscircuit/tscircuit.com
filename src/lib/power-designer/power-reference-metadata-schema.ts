import { z } from "zod"

export const powerRequirementsSchema = z
  .object({
    inputMinVolts: z.number().finite().positive(),
    inputMaxVolts: z.number().finite().positive(),
    outputVolts: z.number().finite().positive(),
    maxLoadAmps: z.number().finite().positive(),
  })
  .refine((limits) => limits.inputMinVolts <= limits.inputMaxVolts, {
    message: "Input minimum must not exceed input maximum",
  })

const publicUrl = z
  .string()
  .url()
  .refine((url) => {
    const parsed = new URL(url)
    return ["https:", "http:"].includes(parsed.protocol)
  })
const releasePath = z
  .string()
  .regex(/^dist\/[a-zA-Z0-9_./-]+$/)
  .refine((path) => !path.split("/").includes(".."))

export const powerReferenceMetadataSchema = z.object({
  version: z.literal(1),
  chip: z.string().min(1),
  datasheetUrl: publicUrl,
  sourceUrl: publicUrl,
  repository: z.object({ url: publicUrl, path: z.string() }).optional(),
  inputMinVolts: z.number().finite().positive(),
  inputMaxVolts: z.number().finite().positive(),
  outputVolts: z.number().finite().positive(),
  maxLoadAmps: z.number().finite().positive(),
  configurations: z
    .array(
      powerRequirementsSchema.and(
        z.object({
          values: z.record(
            z.union([z.number().finite(), z.string(), z.boolean()]),
          ),
          sourcePath: releasePath.optional(),
          circuitJsonPath: releasePath,
        }),
      ),
    )
    .min(1),
})

export type PowerRequirements = z.infer<typeof powerRequirementsSchema>
export type PowerReference = z.infer<typeof powerReferenceMetadataSchema> & {
  name: string
  package_release_id: string
}
