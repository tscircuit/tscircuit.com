import type { ComponentPropsWithoutRef } from "react"
import { usePackagePreviewUrl } from "@/hooks/use-package-preview-url"
import type { PreviewVisibility } from "@/lib/private-preview-url"

export function PackagePreviewImage({
  src,
  pkg,
  ...props
}: ComponentPropsWithoutRef<"img"> & { pkg?: PreviewVisibility }) {
  const image = usePackagePreviewUrl(src, pkg)
  return <img {...props} src={image} />
}
