import { usePackagePreviewUrl } from "@/hooks/use-package-preview-url"
import { usePreviewImages } from "@/hooks/use-preview-images"
import type { Package } from "fake-snippets-api/lib/db/schema"

interface ViewPlaceholdersProps {
  large?: boolean
  packageInfo?: Pick<
    Package,
    | "is_private"
    | "public_dist_enabled"
    | "latest_cad_preview_image_url"
    | "latest_pcb_preview_image_url"
    | "latest_sch_preview_image_url"
  >
  onViewChange?: (view: "3d" | "pcb" | "schematic") => void
}

export default function PreviewImageSquares({
  packageInfo,
  onViewChange,
  large = false,
}: ViewPlaceholdersProps) {
  const { availableViews } = usePreviewImages({
    cadPreviewUrl: usePackagePreviewUrl(
      packageInfo?.latest_cad_preview_image_url ?? undefined,
      packageInfo,
    ),
    pcbPreviewUrl: usePackagePreviewUrl(
      packageInfo?.latest_pcb_preview_image_url ?? undefined,
      packageInfo,
    ),
    schematicPreviewUrl: usePackagePreviewUrl(
      packageInfo?.latest_sch_preview_image_url ?? undefined,
      packageInfo,
    ),
  })
  const handleViewClick = (viewId: string) => {
    onViewChange?.(viewId as "3d" | "pcb" | "schematic")
  }
  if (large) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {availableViews.map((view) => (
          <button
            onClick={() => handleViewClick(view.id)}
            key={view.id}
            className={`aspect-square ${view.status == "loading" ? "bg-slate-900/10 animate-pulse" : (view.backgroundClass ?? "bg-gray-100")} rounded-lg border border-gray-200 dark:border-[#30363d] flex items-center justify-center transition-colors mt-4 overflow-hidden`}
          >
            {view.imageUrl && (
              <img
                src={view.imageUrl}
                className="w-full h-full object-cover rounded-lg"
                onLoad={view.onLoad}
                onError={view.onError}
              />
            )}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {availableViews.map((view) => (
        <button
          key={view.id}
          className={`aspect-square ${view.status == "loading" ? "bg-slate-900/10 animate-pulse" : (view.backgroundClass ?? "bg-gray-100")} rounded-lg border border-gray-200 dark:border-[#30363d] flex items-center justify-center transition-colors overflow-hidden mb-6`}
          onClick={() => handleViewClick(view.id)}
        >
          {view.imageUrl && (
            <img
              src={view.imageUrl}
              className="w-full h-full object-cover rounded-lg"
              onLoad={view.onLoad}
              onError={view.onError}
            />
          )}
        </button>
      ))}
    </div>
  )
}
