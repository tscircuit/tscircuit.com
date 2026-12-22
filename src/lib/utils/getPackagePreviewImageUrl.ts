import type { Package } from "fake-snippets-api/lib/db/schema"

type PreviewImages = Pick<
  Package,
  | "latest_cad_preview_image_url"
  | "latest_pcb_preview_image_url"
  | "latest_sch_preview_image_url"
>

export const getPackagePreviewImageUrl = (
  pkg: PreviewImages,
  view: Package["default_view"] = "3d",
  failedUrls: readonly string[] = [],
) => {
  const available = (url?: string | null) =>
    url && !failedUrls.includes(url) ? url : undefined

  if (view === "schematic") return available(pkg.latest_sch_preview_image_url)
  const pcb = available(pkg.latest_pcb_preview_image_url)
  if (view === "pcb") return pcb

  // Both the Files and 3D tabs use the 3D thumbnail on package cards.
  return available(pkg.latest_cad_preview_image_url) ?? pcb
}
