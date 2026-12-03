import type { PackagePreviewSelection } from "../package-preview-selection"
import type { PowerReferencePackage } from "./catalog"
import { getPackagePreviewUrl } from "../package-file-routes"

export function getPowerReferencePackageUrl({
  design,
  selection,
}: { design: PowerReferencePackage; selection: PackagePreviewSelection }) {
  if (design.rootUrl) return null
  const [author, packageName] = design.name.split("/")
  const path = getPackagePreviewUrl({
    author,
    packageName,
    selection: { ...selection, release: design.releaseId },
  })
  return `https://tscircuit.com${path}`
}

export function getPowerReferenceSourceUrl({
  design,
  file,
}: { design: PowerReferencePackage; file: string }) {
  const path = design.configurations.find(
    (item) => item.circuitJsonPath === file,
  )?.sourcePath
  if (!path) return null
  if (design.rootUrl) return `${design.rootUrl}/${path}`
  return `https://tscircuit.com/${design.name}/blob/${path}?package_release_id=${encodeURIComponent(design.releaseId)}`
}
