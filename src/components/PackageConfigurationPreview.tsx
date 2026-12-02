import { findParameterVariant } from "@/lib/package-preview-parameters"
import { PackagePreviewToolbar } from "@/components/PackagePreviewToolbar"
import { PackageUsage } from "@/components/PackageUsage"
import { PackageParameterPanel } from "@/components/PackageParameterPanel"
import { PackagePreviewChangesProvider } from "@/components/PackagePreviewChanges"
import { PackageCircuitPreview } from "@/components/ViewPackagePage/components/package-circuit-preview"
import { Button } from "@/components/ui/button"
import type { usePackageConfiguration } from "@/hooks/use-package-configuration"
import { getPackagePreviewUrl } from "@/lib/package-file-routes"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { useSchematicViewerController } from "@tscircuit/schematic-viewer"

export function PackageConfigurationPreview({
  configuration,
  onSelectionChange,
  hidePackageLink = false,
  layout = "sidebar",
  hasConfigurableParameters = false,
  views,
  showUsage = true,
}: {
  configuration: ReturnType<typeof usePackageConfiguration>
  onSelectionChange: (selection: PackagePreviewSelection) => void
  layout?: "sidebar" | "inline"
  hasConfigurableParameters?: boolean
  views?: { id: string; label: string }[]
  showUsage?: boolean
  hidePackageLink?: boolean
}) {
  const {
    name,
    releaseId,
    selection,
    view,
    manifest,
    variant,
    circuitJson,
    metadataReady,
    circuitReady,
    error,
  } = configuration
  const { controller, focusSchematicComponent } = useSchematicViewerController()
  const [author, packageName] = name.split("/")
  const resolvedSelection = {
    ...selection,
    release: releaseId,
    file: variant?.circuitJsonPath ?? selection.file,
  }
  const changeView = (view: string) =>
    onSelectionChange({ ...resolvedSelection, view })
  const showSchematicComponent = ({
    source_component_id,
  }: { source_component_id: string }) => {
    const component = circuitJson?.find(
      (element) =>
        element.type === "schematic_component" &&
        element.source_component_id === source_component_id,
    )
    if (!component || component.type !== "schematic_component") return
    focusSchematicComponent(component.schematic_component_id)
    changeView("schematic")
  }
  const hasControls = Boolean(manifest?.parameters.length)
  return (
    <PackagePreviewChangesProvider
      circuitJson={circuitJson ?? null}
      selectionKey={`${releaseId}:${variant?.circuitJsonPath}`}
    >
      <div>
        {layout === "inline" &&
          (hasControls || (!metadataReady && hasConfigurableParameters)) && (
            <div className="min-h-20">
              {hasControls && manifest && variant ? (
                <PackageParameterPanel
                  layout="inline"
                  showReset={false}
                  manifest={manifest}
                  values={variant.values}
                  disabled={!circuitReady || Boolean(error)}
                  onChange={(values) => {
                    const next = findParameterVariant(manifest, values)
                    if (next)
                      onSelectionChange({
                        ...resolvedSelection,
                        file: next.circuitJsonPath,
                      })
                  }}
                />
              ) : null}
            </div>
          )}
        <PackagePreviewToolbar
          className={
            layout === "inline"
              ? "min-h-20 items-start min-[420px]:min-h-10"
              : undefined
          }
          views={views}
          view={view}
          onViewChange={changeView}
          disabled={!metadataReady}
          hidePackageLink={hidePackageLink}
          packageUrl={getPackagePreviewUrl({
            author,
            packageName,
            selection: resolvedSelection,
          })}
        />
        <div
          className={
            layout === "sidebar" && (hasControls || (!metadataReady && !error))
              ? "grid min-h-[620px] items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]"
              : "min-h-[620px]"
          }
        >
          {layout === "sidebar" && hasControls && manifest && variant ? (
            <PackageParameterPanel
              manifest={manifest}
              values={variant.values}
              disabled={!circuitReady || Boolean(error)}
              onChange={(values) => {
                const next = findParameterVariant(manifest, values)!
                onSelectionChange({
                  ...resolvedSelection,
                  file: next.circuitJsonPath,
                })
              }}
            />
          ) : layout === "sidebar" && !metadataReady && !error ? (
            <div
              className="h-[620px] rounded-lg bg-gray-50"
              aria-hidden="true"
            />
          ) : null}
          <div
            data-preview-stage
            className={
              layout === "inline"
                ? "h-[620px] min-w-0 overflow-hidden"
                : "min-w-0"
            }
          >
            {error ? (
              <div
                className="flex h-[620px] flex-col items-center justify-center gap-3"
                role="alert"
              >
                <p>Unable to load the circuit preview.</p>
                <Button variant="outline" onClick={configuration.retry}>
                  Retry
                </Button>
              </div>
            ) : !circuitReady ? (
              <div
                className="flex h-[620px] items-center justify-center rounded-md bg-gray-50 text-sm text-slate-500"
                aria-busy="true"
              >
                {layout === "inline" && "Loading circuit preview…"}
              </div>
            ) : layout === "sidebar" && hidePackageLink && !hasControls ? (
              <p className="py-8 text-sm text-gray-500">
                This release has no published configuration fields.
              </p>
            ) : (
              <PackageCircuitPreview
                key={releaseId}
                view={view}
                circuitJson={circuitJson}
                packageFiles={configuration.files}
                isLoading3d={Boolean(manifest && !configuration.scope.glb)}
                schematicController={controller}
                onViewSchematicComponent={
                  circuitJson?.some(
                    (element) => element.type === "schematic_component",
                  )
                    ? showSchematicComponent
                    : undefined
                }
              />
            )}
          </div>
        </div>
        {showUsage && manifest && variant && (
          <PackageUsage
            packageName={configuration.packageInfo?.name ?? name}
            declarationFileId={
              configuration.files?.find(
                (file) => file.file_path === "dist/index.d.ts",
              )?.package_file_id
            }
            values={variant.values}
          />
        )}
      </div>
    </PackagePreviewChangesProvider>
  )
}
