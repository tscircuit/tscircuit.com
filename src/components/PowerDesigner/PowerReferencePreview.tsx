import { PackagePreviewProvider } from "@/components/PackagePreviewScope"
import { PackageConfigurationPreview } from "@/components/PackageConfigurationPreview"
import { Button } from "@/components/ui/button"
import { usePackageConfiguration } from "@/hooks/use-package-configuration"
import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import type { discoverPowerReferences } from "@/lib/power-designer/discover-power-references"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { useEffect } from "react"
import { getPowerReferencePackageUrl } from "@/lib/power-designer/get-power-reference-url"

export default function PowerReferencePreview({
  reference,
  selection,
  onSelectionChange,
  revealRequest,
  onReady,
}: {
  revealRequest?: number
  onReady?: () => void
  reference: Awaited<ReturnType<typeof discoverPowerReferences>>[number]
  selection: PackagePreviewSelection
  onSelectionChange: (selection: PackagePreviewSelection) => void
}) {
  const configuration = usePackageConfiguration({
    name: reference.name,
    selection: {
      ...selection,
      release: selection.release || reference.package_release_id,
    },
  })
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
            className="h-9 px-2 text-xs sm:px-3 sm:text-sm"
            asChild
          >
            <a
              href={reference.datasheetUrl}
              download={`${reference.chip}-datasheet.pdf`}
              target="_blank"
              rel="noreferrer"
            >
              Download datasheet
            </a>
          </Button>
          {packageUrl && (
            <Button
              variant="outline"
              className="h-9 px-2 text-xs sm:px-3 sm:text-sm"
              asChild
            >
              <a href={packageUrl} target="_blank" rel="noopener noreferrer">
                Open reference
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
              Open current configuration
            </Button>
          </div>
        ) : (
          <PackagePreviewProvider value={configuration.scope}>
            <PackageConfigurationPreview
              configuration={{
                ...configuration,
                view,
                error,
                ready: configuration.ready && !error,
              }}
              layout="workspace"
              hideUsage
              hasConfigurableParameters={reference.configurations.length > 1}
              hidePackageLink
              views={
                views.length ? views : [{ id: "schematic", label: "Schematic" }]
              }
              onSelectionChange={(next) => {
                const circuit = configuration.circuitBundle?.[next.file ?? ""]
                const nextView =
                  circuit &&
                  !getCircuitPreviewViews(circuit).some(
                    (item) => item.id === next.view,
                  )
                    ? "schematic"
                    : next.view
                onSelectionChange({ ...next, view: nextView })
              }}
            />
          </PackagePreviewProvider>
        )}
      </div>
    </section>
  )
}
