import { usePackagePreviewChanges } from "@/components/PackagePreviewChanges"
import {
  SchematicViewer,
  type SchematicViewerController,
} from "@tscircuit/schematic-viewer"
import type { ColorOverrides } from "circuit-to-svg"
import { useMemo, useRef } from "react"
import { useCurrentPackageCircuitJson } from "../../hooks/use-current-package-circuit-json"

export default function SchematicView({
  controller,
  height = 620,
  clickToInteractEnabled = true,
  colorOverrides,
}: {
  controller?: SchematicViewerController
  height?: number | string
  clickToInteractEnabled?: boolean
  colorOverrides?: ColorOverrides
}) {
  const { circuitJson, isLoading, error } = useCurrentPackageCircuitJson()
  const changes = usePackagePreviewChanges()
  const isConfigurationPreview = changes !== null
  const revision = useRef(0)
  const viewerCircuit = useMemo(() => {
    if (!circuitJson) return []
    if (!isConfigurationPreview) return circuitJson
    // The viewer caches SVGs by array length and editCount. Value-only
    // configuration changes need a revision even when no parts are added.
    return Object.assign([...circuitJson], { editCount: ++revision.current })
  }, [circuitJson, isConfigurationPreview])
  if (isLoading) {
    return (
      <div className="border border-gray-200 dark:border-[#30363d] rounded-md p-8 mb-4 bg-white dark:bg-[#0d1117] flex items-center justify-center h-[620px]">
        <p className="text-gray-500 dark:text-[#8b949e]">
          Loading schematic view...
        </p>
      </div>
    )
  }

  if (error || !circuitJson) {
    return (
      <div className="border border-gray-200 dark:border-[#30363d] rounded-md p-8 mb-4 bg-white dark:bg-[#0d1117] flex items-center justify-center">
        <p className="text-red-500 dark:text-red-400">
          {error || "Circuit JSON not available"}
        </p>
      </div>
    )
  }

  return (
    <div style={{ height }}>
      <SchematicViewer
        controller={controller}
        colorOverrides={colorOverrides}
        disableGroups
        clickToInteractEnabled={clickToInteractEnabled}
        circuitJson={viewerCircuit}
        highlightedSchematicComponentIds={changes?.schematicComponentIds}
        highlightedSchematicTextIds={changes?.schematicTextIds}
        containerStyle={{
          height,
        }}
      />
    </div>
  )
}
