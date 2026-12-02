import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import { AnalogSimulationViewer } from "@tscircuit/schematic-viewer"
import type { AnyCircuitElement } from "circuit-json"
import { lazy, Suspense } from "react"
import type { SchematicViewerController } from "@tscircuit/schematic-viewer"
import type { ComponentProps } from "react"
import { KeepMountedView } from "./keep-mounted-view"
import ThreeDView from "./tab-views/3d-view"
import PCBView from "./tab-views/pcb-view"
import SchematicView from "./tab-views/schematic-view"

const BOMView = lazy(() => import("./tab-views/bom-view"))

export function PackageCircuitPreview({
  view,
  circuitJson,
  packageFiles,
  schematicController,
  onViewSchematicComponent,
  isLoading3d = false,
}: {
  view: string
  circuitJson?: AnyCircuitElement[]
  packageFiles?: { file_path: string; package_file_id: string }[]
  schematicController?: SchematicViewerController
  isLoading3d?: boolean
  onViewSchematicComponent?: ComponentProps<
    typeof ThreeDView
  >["onViewSchematicComponent"]
}) {
  return (
    <>
      <KeepMountedView active={view === "bom"}>
        <Suspense fallback={<div className="h-[620px]" aria-busy="true" />}>
          <BOMView />
        </Suspense>
      </KeepMountedView>
      {circuitJson &&
        getCircuitPreviewViews(circuitJson).some(
          (view) => view.id === "simulation",
        ) && (
          <KeepMountedView active={view === "simulation"}>
            <AnalogSimulationViewer
              circuitJson={circuitJson}
              hideSchematic
              containerStyle={{ height: 620 }}
            />
          </KeepMountedView>
        )}
      <KeepMountedView active={view === "3d"}>
        {isLoading3d ? (
          <div
            className="flex h-[620px] items-center justify-center bg-gray-50 text-sm text-slate-500"
            aria-busy="true"
          >
            Loading 3D preview…
          </div>
        ) : (
          <ThreeDView
            packageFiles={packageFiles}
            arePackageFilesFetched
            onViewSchematicComponent={onViewSchematicComponent}
          />
        )}
      </KeepMountedView>
      <KeepMountedView active={view === "pcb"}>
        <PCBView
          renderer="canvas"
          className="h-[620px]"
          onViewSchematicComponent={onViewSchematicComponent}
        />
      </KeepMountedView>
      <KeepMountedView active={view === "schematic"}>
        <SchematicView controller={schematicController} />
      </KeepMountedView>
    </>
  )
}
