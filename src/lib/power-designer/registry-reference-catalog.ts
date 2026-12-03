import { z } from "zod"
import { powerReferenceMetadataSchema } from "./reference-catalog"
import { powerReferencePackages } from "./references"
import type { PowerReferencePackage } from "./catalog"

const referenceDesignsSchema = z.object({
  reference_designs: z.array(
    z.object({ name: z.string(), package_release_id: z.string().uuid() }),
  ),
})
const packageFileSchema = z.object({
  package_file: z.object({ content_text: z.string() }),
})

async function readRegistryJson({
  apiBaseUrl,
  route,
  params,
  signal,
}: {
  apiBaseUrl: string
  route: string
  params: Record<string, string>
  signal?: AbortSignal
}): Promise<unknown> {
  const response = await fetch(
    `${apiBaseUrl.replace(/\/$/, "")}/${route}?${new URLSearchParams(params)}`,
    { signal },
  )
  if (!response.ok)
    throw new Error(
      `Registry request failed: ${route} (HTTP ${response.status})`,
    )
  return response.json()
}

async function loadReferencePackage({
  reference,
  apiBaseUrl,
  signal,
}: {
  reference: (typeof powerReferencePackages)[number]
  apiBaseUrl: string
  signal?: AbortSignal
}): Promise<PowerReferencePackage> {
  const listing = referenceDesignsSchema.parse(
    await readRegistryJson({
      apiBaseUrl,
      signal,
      route: "datasheets/list_reference_designs",
      params: { chip_name: reference.chip },
    }),
  )
  const published = listing.reference_designs.find(
    (pkg) => pkg.name === reference.name,
  )
  if (!published)
    throw new Error(`No public built reference package: ${reference.name}`)
  const result = packageFileSchema.parse(
    await readRegistryJson({
      apiBaseUrl,
      signal,
      route: "package_files/get",
      params: {
        package_release_id: published.package_release_id,
        file_path: "dist/power-reference.json",
      },
    }),
  )
  const metadata = powerReferenceMetadataSchema.parse(
    JSON.parse(result.package_file.content_text),
  )
  if (metadata.id !== reference.id || metadata.chip !== reference.chip)
    throw new Error(`Reference metadata does not match ${reference.name}`)
  const { version, ...design } = metadata
  return {
    ...design,
    name: published.name,
    releaseId: published.package_release_id,
  }
}

/** Uses the existing public datasheet lookup and release-file APIs, without a local fallback. */
export async function loadRegistryPowerReferenceCatalog({
  apiBaseUrl,
  signal,
}: {
  apiBaseUrl: string
  signal?: AbortSignal
}) {
  return Promise.all(
    powerReferencePackages.map((reference) =>
      loadReferencePackage({ reference, apiBaseUrl, signal }),
    ),
  )
}
