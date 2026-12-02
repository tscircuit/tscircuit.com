import { PackagePreviewProvider } from "@/components/PackagePreviewScope"
import { PackageConfigurationPreview } from "@/components/PackageConfigurationPreview"
import { Button } from "@/components/ui/button"
import { usePackageConfiguration } from "@/hooks/use-package-configuration"
import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import type { PowerReferencePackage } from "@/lib/power-designer/catalog"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { useEffect, useState } from "react"

export default function PowerDesignPreview({
  design,
  selection,
  onSelectionChange,
  revealRequest,
  onReady,
}: {
  revealRequest?: number
  onReady?: () => void
  design: PowerReferencePackage
  selection: PackagePreviewSelection
  onSelectionChange: (selection: PackagePreviewSelection) => void
}) {
  const configuration = usePackageConfiguration({
    name: design.name,
    selection,
    artifactSource: { rootUrl: design.rootUrl, releaseId: design.releaseId },
  })
  const [copyStatus, setCopyStatus] = useState("")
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
    selection.release !== design.releaseId
  const error =
    unknownSelection || mismatchedRelease
      ? new Error(
          "This configuration is not available in the selected release.",
        )
      : configuration.error
  useEffect(() => setCopyStatus(""), [configuration.variant?.circuitJsonPath])
  useEffect(() => {
    if (configuration.ready && !error) onReady?.()
  }, [configuration.ready, revealRequest, onReady, error])
  return (
    <section
      id="design-preview"
      aria-labelledby="design-preview-heading"
      className="min-w-0 bg-white"
    >
      <div className="grid min-h-[72px] gap-3 px-5 py-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <h2
          id="design-preview-heading"
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight"
        >
          {design.chip}
        </h2>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" className="h-9" asChild>
            <a
              href={design.datasheetUrl}
              download={`${design.chip}-datasheet.pdf`}
              target="_blank"
              rel="noreferrer"
            >
              Download datasheet
            </a>
          </Button>
          <Button
            disabled={
              !configuration.ready || Boolean(error) || !configuration.source
            }
            aria-label="Copy TSX"
            className="h-9 min-w-24 rounded-md bg-blue-600 px-4 shadow-sm hover:bg-blue-700"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(configuration.source!)
                setCopyStatus("TSX copied")
              } catch {
                setCopyStatus("Clipboard unavailable.")
              }
            }}
          >
            {copyStatus === "TSX copied" ? "Copied" : "Copy TSX"}
          </Button>
        </div>
      </div>
      <p role="status" className="sr-only">
        {copyStatus}
      </p>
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
                  release: design.releaseId,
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
              layout="inline"
              showUsage={false}
              hidePackageLink
              views={
                views.length ? views : [{ id: "schematic", label: "Schematic" }]
              }
              parameterFallback={
                <div className="flex min-h-20 items-start pt-1">
                  <div>
                    <span className="mb-1 block text-sm font-medium text-slate-600">
                      Output voltage
                    </span>
                    <span className="text-sm tabular-nums">
                      {design.outputVolts} V
                    </span>
                  </div>
                </div>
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
