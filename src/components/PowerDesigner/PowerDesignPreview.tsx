import { PackagePreviewProvider } from "@/components/PackagePreviewScope"
import { PackageConfigurationPreview } from "@/components/PackageConfigurationPreview"
import { Button } from "@/components/ui/button"
import { usePackageConfiguration } from "@/hooks/use-package-configuration"
import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import type { PowerReferencePackage } from "@/lib/power-designer/catalog"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { useEffect } from "react"
import { saveAs } from "file-saver"
import { getPowerReferenceDetailUrl } from "@/lib/power-designer/links"

export default function PowerDesignPreview({
  design,
  selection,
  onSelectionChange,
  revealRequest,
  onReady,
  isReferencePage = false,
}: {
  isReferencePage?: boolean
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
  useEffect(() => {
    if (configuration.ready && !error) onReady?.()
  }, [configuration.ready, revealRequest, onReady, error])
  return (
    <section
      id="design-preview"
      aria-labelledby="design-preview-heading"
      className="min-w-0 bg-white [container-type:inline-size] [overflow-anchor:none]"
    >
      <div className="grid min-h-[72px] gap-3 px-5 py-4 [@container(min-width:760px)]:flex [@container(min-width:760px)]:flex-wrap [@container(min-width:760px)]:items-center [@container(min-width:760px)]:justify-between">
        <h2
          id="design-preview-heading"
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight"
        >
          {design.chip}
        </h2>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            variant="outline"
            className="col-span-2 h-9 sm:col-span-1"
            asChild
          >
            <a
              href={design.datasheetUrl}
              onClick={(event) => {
                event.preventDefault()
                if (
                  configuration.circuitReady &&
                  !error &&
                  configuration.source
                )
                  saveAs(
                    new Blob([configuration.source], {
                      type: "text/plain;charset=utf-8",
                    }),
                    event.currentTarget.download,
                  )
              }}
              download={`${design.chip}-datasheet.pdf`}
              target="_blank"
              rel="noreferrer"
            >
              Download datasheet
            </a>
          </Button>
          <Button
            asChild
            className={`${isReferencePage ? "col-span-2 sm:col-span-1" : ""} h-9 bg-blue-600 px-3 text-xs shadow-sm hover:bg-blue-700 sm:text-sm`}
          >
            <a
              className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
              aria-disabled={
                !configuration.circuitReady ||
                Boolean(error) ||
                !configuration.source ||
                !configuration.sourcePath
              }
              href={
                configuration.circuitReady &&
                !error &&
                configuration.source &&
                configuration.sourcePath &&
                configuration.variant
                  ? `${design.rootUrl}/${configuration.sourcePath}`
                  : undefined
              }
              onClick={(event) => {
                event.preventDefault()
                if (
                  configuration.circuitReady &&
                  !error &&
                  configuration.source
                )
                  saveAs(
                    new Blob([configuration.source], {
                      type: "text/plain;charset=utf-8",
                    }),
                    event.currentTarget.download,
                  )
              }}
              download={`${design.chip}-${design.configurations.find((item) => item.circuitJsonPath === configuration.variant?.circuitJsonPath)?.outputVolts ?? design.outputVolts}V.tsx`}
            >
              Download TSX
            </a>
          </Button>
          {!isReferencePage && (
            <Button
              variant="outline"
              className="h-9 px-3 text-xs sm:text-sm"
              asChild
            >
              <a
                href={getPowerReferenceDetailUrl({
                  id: design.id,
                  selection: {
                    ...selection,
                    file: configuration.variant?.circuitJsonPath,
                    release: configuration.releaseId,
                    view,
                  },
                })}
              >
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
              layout="workspace"
              showUsage={false}
              hasConfigurableParameters={design.configurations.length > 1}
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
