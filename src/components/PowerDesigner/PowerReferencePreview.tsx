import { PackagePreviewProvider } from "@/components/PackagePreviewScope"
import { PowerReferencePreviewSkeleton } from "./PowerReferencePreviewSkeleton"
import { Button } from "@/components/ui/button"
import type { usePackageConfiguration } from "@/hooks/use-package-configuration"
import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import type { discoverPowerReferences } from "@/lib/power-designer/discover-power-references"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { lazy, Suspense, useEffect } from "react"
import { ExternalLink } from "lucide-react"
import { getPowerReferencePackageUrl } from "@/lib/power-designer/get-power-reference-url"

const PackageConfigurationPreview = lazy(() =>
  import("@/components/PackageConfigurationPreview").then((module) => ({
    default: module.PackageConfigurationPreview,
  })),
)

export default function PowerReferencePreview({
  reference,
  selection,
  onSelectionChange,
  revealRequest,
  onReady,
  configuration,
}: {
  revealRequest?: number
  onReady?: () => void
  reference: Awaited<ReturnType<typeof discoverPowerReferences>>[number]
  selection: PackagePreviewSelection
  onSelectionChange: (selection: PackagePreviewSelection) => void
  configuration: ReturnType<typeof usePackageConfiguration>
}) {
  const views = getCircuitPreviewViews(configuration.circuitJson ?? [])
  const view = views.some((item) => item.id === configuration.view)
    ? configuration.view
    : "schematic"
  const unknownSelection =
    configuration.manifest &&
    selection.file &&
    !configuration.manifest.variants.some(
      (variant) => variant.circuitJsonPath === selection.file,
    )
  const mismatchedRelease =
    configuration.metadataReady &&
    selection.release &&
    selection.release !== reference.package_release_id
  const error =
    unknownSelection || mismatchedRelease
      ? new Error(
          "This configuration is not available in the selected release.",
        )
      : configuration.error
  const packageUrl = getPowerReferencePackageUrl({
    reference,
    selection: { file: configuration.variant?.circuitJsonPath, view },
  })
  useEffect(() => {
    if (configuration.ready && !error) onReady?.()
  }, [configuration.ready, revealRequest, onReady, error])
  return (
    <section
      id="design-preview"
      aria-labelledby="design-preview-heading"
      aria-busy={!configuration.circuitReady && !error}
      className="min-w-0 bg-white [container-type:inline-size] [overflow-anchor:none]"
    >
      <div className="grid min-h-[72px] gap-3 px-5 py-4 [@container(min-width:760px)]:flex [@container(min-width:760px)]:flex-wrap [@container(min-width:760px)]:items-center [@container(min-width:760px)]:justify-between">
        <h2
          id="design-preview-heading"
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight"
        >
          {reference.chip}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className="h-9 gap-1.5 px-2 text-xs sm:px-3 sm:text-sm"
            asChild
          >
            <a
              href={reference.datasheetUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Datasheet
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Button>
          {packageUrl && (
            <Button
              variant="outline"
              className="h-9 px-2 text-xs sm:px-3 sm:text-sm"
              asChild
            >
              <a href={packageUrl} target="_blank" rel="noopener noreferrer">
                Open Reference
              </a>
            </Button>
          )}
        </div>
      </div>
      <div className="min-h-16 border-t border-slate-200 px-5 pt-3">
        {unknownSelection || mismatchedRelease ? (
          <div
            role="alert"
            className="flex h-[700px] flex-col items-center justify-center gap-4 text-sm"
          >
            <p>
              This configuration is unavailable in the current reference
              package.
            </p>
            <Button
              variant="outline"
              onClick={() =>
                onSelectionChange({
                  release: reference.package_release_id,
                  file: configuration.variant?.circuitJsonPath,
                  view: "schematic",
                })
              }
            >
              Open Current Configuration
            </Button>
          </div>
        ) : (
          <PackagePreviewProvider value={configuration.scope}>
            <Suspense fallback={<PowerReferencePreviewSkeleton hideHeader />}>
              <PackageConfigurationPreview
                configuration={{
                  ...configuration,
                  view,
                  error,
                  ready: configuration.ready && !error,
                }}
                layout="workspace"
                hasConfigurableParameters={reference.configurations.length > 1}
                hidePackageLink
                views={
                  views.length
                    ? views
                    : [{ id: "schematic", label: "Schematic" }]
                }
                onSelectionChange={onSelectionChange}
              />
            </Suspense>
          </PackagePreviewProvider>
        )}
      </div>
    </section>
  )
}
