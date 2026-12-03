import { z } from "zod"
import {
  powerReferenceMetadataSchema,
  type PowerReference,
} from "./power-reference-metadata-schema"

export type RegistryRequest = (request: {
  route: string
  searchParams?: Record<string, string>
  body?: { query: string }
}) => Promise<unknown>

const packageName = z.string().regex(/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+$/)
const searchResponse = z.object({
  packages: z.array(
    z.object({
      name: packageName,
      last_built_release_id: z.string().uuid().nullish(),
      is_public: z.boolean(),
      is_private: z.boolean().nullish(),
      is_unlisted: z.boolean().nullish(),
    }),
  ),
})
const referencesResponse = z.object({
  reference_designs: z.array(
    z.object({ name: packageName, package_release_id: z.string().uuid() }),
  ),
})
const fileResponse = z.object({
  package_file: z.object({ content_text: z.string() }),
})
type ChipName = string
type PackageName = string
type ReferenceListings = Map<
  ChipName,
  Promise<z.infer<typeof referencesResponse>>
>

function getReferences(
  { chipName, listings }: { chipName: ChipName; listings: ReferenceListings },
  request: RegistryRequest,
) {
  let listing = listings.get(chipName)
  if (!listing) {
    listing = request({
      route: "datasheets/list_reference_designs",
      searchParams: { chip_name: chipName },
    }).then((response) => referencesResponse.parse(response))
    listings.set(chipName, listing)
  }
  return listing
}

async function readMetadata(
  { package_release_id }: { package_release_id: string },
  request: RegistryRequest,
) {
  const response = fileResponse.parse(
    await request({
      route: "package_files/get",
      searchParams: {
        package_release_id,
        file_path: "dist/power-reference.json",
      },
    }),
  )
  return powerReferenceMetadataSchema.parse(
    JSON.parse(response.package_file.content_text),
  )
}

/** Discover through registry search, then verify the existing public reference association.
 * A missing metadata file is an ordinary non-power package. Other failures are
 * surfaced so a registry outage can never be presented as an electrical no-match.
 */
export async function discoverPowerReferences({
  request,
  query = "power reference",
  chip,
  isNotFound,
}: {
  request: RegistryRequest
  query?: string
  chip?: string
  isNotFound: (error: unknown) => boolean
}): Promise<PowerReference[]> {
  if (!query.trim()) throw new Error("Registry search query must not be empty")
  const listings: ReferenceListings = new Map()
  const candidates = chip
    ? (
        await getReferences({ chipName: chip, listings }, request)
      ).reference_designs.map((reference) => ({
        name: reference.name,
        package_release_id: reference.package_release_id,
      }))
    : searchResponse
        .parse(await request({ route: "packages/search", body: { query } }))
        .packages.filter(
          (pkg) =>
            pkg.is_public &&
            !pkg.is_private &&
            !pkg.is_unlisted &&
            pkg.last_built_release_id,
        )
        .map((pkg) => ({
          name: pkg.name,
          package_release_id: pkg.last_built_release_id!,
        }))
  const discovered: PowerReference[] = []
  const unique = [
    ...new Map<PackageName, (typeof candidates)[number]>(
      candidates.map((pkg) => [pkg.name, pkg]),
    ).values(),
  ]
  for (let offset = 0; offset < unique.length; offset += 4) {
    const references = await Promise.all(
      unique.slice(offset, offset + 4).map(async (candidate) => {
        let metadata: Awaited<ReturnType<typeof readMetadata>>
        try {
          metadata = await readMetadata(candidate, request)
        } catch (error) {
          if (isNotFound(error)) return null
          throw error
        }
        const registered = (
          await getReferences({ chipName: metadata.chip, listings }, request)
        ).reference_designs.find(
          (reference) => reference.name === candidate.name,
        )
        if (!registered) return null
        if (registered.package_release_id !== candidate.package_release_id)
          metadata = await readMetadata(
            { package_release_id: registered.package_release_id },
            request,
          )
        return {
          ...metadata,
          name: registered.name,
          package_release_id: registered.package_release_id,
        }
      }),
    )
    discovered.push(...references.filter((reference) => reference !== null))
  }
  return discovered.sort((left, right) => left.name.localeCompare(right.name))
}
