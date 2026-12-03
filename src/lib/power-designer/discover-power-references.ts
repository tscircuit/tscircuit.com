import type { Package, PackageFile } from "fake-snippets-api/lib/db/schema"
import type { ReferenceDesign } from "@/hooks/use-datasheet-reference-design-packages"
import { readPackagePowerMetadata } from "./read-package-power-metadata"

export type RegistryRequest = (request: {
  route: string
  searchParams?: Record<string, string>
  body?: { query: string }
}) => Promise<unknown>

type ChipName = string
type PackageName = string
type ReferenceListings = Map<ChipName, Promise<ReferenceDesign[]>>

function getReferences(
  { chipName, listings }: { chipName: ChipName; listings: ReferenceListings },
  request: RegistryRequest,
) {
  let listing = listings.get(chipName)
  if (!listing) {
    listing = request({
      route: "datasheets/list_reference_designs",
      searchParams: { chip_name: chipName },
    }).then(
      (response) =>
        (response as { reference_designs: ReferenceDesign[] })
          .reference_designs,
    )
    listings.set(chipName, listing)
  }
  return listing
}

async function readMetadata(
  { package_release_id }: { package_release_id: string },
  request: RegistryRequest,
) {
  const response = (await request({
    route: "package_files/get",
    searchParams: {
      package_release_id,
      file_path: "dist/power-reference.json",
    },
  })) as { package_file: PackageFile }
  if (typeof response.package_file.content_text !== "string")
    throw new Error("Missing published package metadata")
  return readPackagePowerMetadata(response.package_file.content_text)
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
}) {
  if (!query.trim()) throw new Error("Registry search query must not be empty")
  const listings: ReferenceListings = new Map()
  const candidates = chip
    ? (await getReferences({ chipName: chip, listings }, request)).map(
        (reference) => ({
          name: reference.name,
          package_release_id: reference.package_release_id,
        }),
      )
    : (
        (await request({ route: "packages/search", body: { query } })) as {
          packages: Package[]
        }
      ).packages
        .filter(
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
  const discovered = []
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
        ).find((reference) => reference.name === candidate.name)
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
