import { findParameterVariant } from "@/lib/package-preview-parameters"
import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import { PackagePreviewToolbar } from "@/components/PackagePreviewToolbar"
import { PackageUsage } from "@/components/PackageUsage"
import { PackageParameterPanel } from "@/components/PackageParameterPanel"
import { PackagePreviewChangesProvider } from "@/components/PackagePreviewChanges"
import { PackageCircuitPreview } from "@/components/ViewPackagePage/components/package-circuit-preview"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { usePackageConfiguration } from "@/hooks/use-package-configuration"
import { getPackagePreviewUrl } from "@/lib/package-file-routes"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { useSchematicViewerController } from "@tscircuit/schematic-viewer"

export function PackageConfigurationPreview({
  configuration,
  onSelectionChange,
  hidePackageLink = false,
  layout = "sidebar",
  views,
  hasConfigurableParameters = false,
}: {
  configuration: ReturnType<typeof usePackageConfiguration>
  onSelectionChange: (selection: PackagePreviewSelection) => void
  layout?: "sidebar" | "workspace"
  views?: { id: string; label: string }[]
  hidePackageLink?: boolean
  hasConfigurableParameters?: boolean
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
  const showParameters =
    hasControls ||
    (!metadataReady &&
      !error &&
      (layout !== "workspace" || hasConfigurableParameters))
  return (
    <PackagePreviewChangesProvider
      circuitJson={circuitJson ?? null}
      selectionKey={`${releaseId}:${variant?.circuitJsonPath}`}
    >
      <div
        className={
          layout === "workspace" ? "[container-type:inline-size]" : undefined
        }
      >
        {layout === "workspace" && !circuitReady && !error ? (
          <div
            className="mb-4 min-h-20 [@container(min-width:480px)]:min-h-10"
            aria-hidden="true"
          >
            <Skeleton className="h-10 w-64 max-w-full" />
          </div>
        ) : (
          <PackagePreviewToolbar
            className={
              layout === "workspace"
                ? "min-h-20 items-start [@container(min-width:480px)]:min-h-10"
                : undefined
            }
            views={
              views ??
              (circuitJson ? getCircuitPreviewViews(circuitJson) : undefined)
            }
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
        )}
        <div
          className={
            showParameters
              ? layout === "workspace"
                ? "grid min-h-[620px] items-start gap-4 [@container(min-width:760px)]:grid-cols-[220px_minmax(0,1fr)]"
                : "grid min-h-[620px] items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]"
              : "min-h-[620px]"
          }
        >
          {hasControls && manifest && variant ? (
            <PackageParameterPanel
              className={
                layout === "workspace"
                  ? "h-auto min-h-40 [&_label]:capitalize [@container(min-width:760px)]:h-[620px]"
                  : undefined
              }
              hideReset={layout === "workspace"}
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
          ) : showParameters ? (
            <div
              className={
                layout === "workspace"
                  ? "h-40 rounded-lg bg-gray-50 [@container(min-width:760px)]:h-[620px]"
                  : "h-[620px] rounded-lg bg-gray-50"
              }
              aria-hidden="true"
            />
          ) : null}
          <div
            data-preview-stage
            className={
              layout === "workspace"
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
                {layout === "workspace" && "Loading circuit preview…"}
              </div>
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
        <div
          className={
            layout === "workspace" ? "flow-root min-h-[312px]" : undefined
          }
        >
          {manifest && variant && (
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
      </div>
    </PackagePreviewChangesProvider>
  )
}
