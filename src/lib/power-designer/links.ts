import type { PackagePreviewSelection } from "../package-preview-selection"
import type { PowerReferencePackage } from "./catalog"

export function getPowerReferenceDetailUrl({
  id,
  selection = {},
}: { id: string; selection?: PackagePreviewSelection }) {
  const query = new URLSearchParams()
  if (selection.file) query.set("preview_file", selection.file)
  if (selection.release) query.set("package_release_id", selection.release)
  return `/power-designer/reference/${encodeURIComponent(id)}${query.size ? `?${query}` : ""}${selection.view ? `#${selection.view}` : ""}`
}

export function getPowerReferenceSourceUrl({
  design,
  file,
}: { design: PowerReferencePackage; file: string }) {
  const path = design.configurations.find(
    (item) => item.circuitJsonPath === file,
  )?.sourcePath
  return path ? `${design.rootUrl}/${path}` : null
}
