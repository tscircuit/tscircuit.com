import type { ReferenceDesign } from "@/hooks/use-datasheet-reference-design-packages"
import { getPackagePreviewUrl } from "../package-file-routes"
import type { PackagePreviewSelection } from "../package-preview-selection"

export function getPowerReferencePackageUrl({
  reference,
  selection,
}: { reference: ReferenceDesign; selection: PackagePreviewSelection }) {
  const [author = "", packageName = ""] = reference.name
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .split("/")
  const path = getPackagePreviewUrl({
    author,
    packageName,
    customize: true,
    selection: { ...selection, release: reference.package_release_id },
  })
  return `https://tscircuit.com${path}`
}

export function getPowerReferenceUrl({
  name,
  file,
  search,
}: { name: string; file?: string; search: string }) {
  const withoutHash = search.split("#")[0] ?? ""
  const queryIndex = withoutHash.indexOf("?")
  const normalizedSearch =
    queryIndex >= 0
      ? withoutHash.slice(queryIndex + 1)
      : withoutHash.includes("=") && !withoutHash.startsWith("/")
        ? withoutHash
        : ""
  const params = new URLSearchParams(normalizedSearch)
  params.set("design", name)
  params.delete("package_release_id")
  if (file) params.set("preview_file", file)
  else params.delete("preview_file")
  return `/power-design?${params}`
}
