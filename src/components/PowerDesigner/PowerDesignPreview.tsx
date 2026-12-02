import { PackagePreviewProvider } from "@/components/PackagePreviewScope"
import { PackagePreviewToolbar } from "@/components/PackagePreviewToolbar"
import { PackageCircuitPreview } from "@/components/ViewPackagePage/components/package-circuit-preview"
import { KeepMountedView } from "@/components/ViewPackagePage/components/keep-mounted-view"
import { Button } from "@/components/ui/button"
import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import {
  getPowerDesignArtifactPaths,
  type PowerDesign,
} from "@/lib/power-designer/catalog"
import { AnalogSimulationViewer } from "@tscircuit/schematic-viewer"
import type { AnyCircuitElement } from "circuit-json"
import { lazy, Suspense, useState } from "react"
import { useQuery } from "react-query"

const BOMView = lazy(
  () => import("@/components/ViewPackagePage/components/tab-views/bom-view"),
)

async function loadPowerDesign(design: PowerDesign) {
  const paths = getPowerDesignArtifactPaths(design.id)
  const [sourceResponse, circuitResponse] = await Promise.all([
    fetch(paths.source),
    fetch(paths.circuit),
  ])
  if (!sourceResponse.ok || !circuitResponse.ok)
    throw new Error("Unable to load design artifacts.")
  const source = await sourceResponse.text()
  const circuitJson: AnyCircuitElement[] = await circuitResponse.json()
  if (
    !Array.isArray(circuitJson) ||
    !getCircuitPreviewViews(circuitJson).length
  )
    throw new Error("Invalid circuit preview.")
  return { source, circuitJson }
}

export default function PowerDesignPreview({
  design,
}: { design: PowerDesign }) {
  const artifacts = useQuery(
    ["powerDesignerArtifacts", design.id],
    () => loadPowerDesign(design),
    { staleTime: Infinity, retry: false, refetchOnWindowFocus: false },
  )
  const [copyStatus, setCopyStatus] = useState("")
  const [selectedView, setSelectedView] = useState("schematic")
  const views = getCircuitPreviewViews(artifacts.data?.circuitJson ?? [])
  const view = views.some((item) => item.id === selectedView)
    ? selectedView
    : (views[0]?.id ?? "schematic")
  return (
    <section
      id="design-preview"
      aria-labelledby="design-preview-heading"
      className="min-w-0 bg-white"
    >
      <div className="grid min-h-[72px] gap-3 px-5 py-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <h2
          id="design-preview-heading"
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
            disabled={!artifacts.data}
            aria-label="Copy TSX"
            className="h-9 min-w-24 rounded-md bg-blue-600 px-4 shadow-sm hover:bg-blue-700"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(artifacts.data!.source)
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
        <PackagePreviewToolbar
          view={view}
          views={views}
          onViewChange={setSelectedView}
          hidePackageLink
          disabled={!artifacts.data}
        />
      </div>
      {artifacts.isError ? (
        <div role="alert" className="space-y-4 p-6 text-sm">
          <p>Unable to load the circuit preview.</p>
          <Button variant="outline" onClick={() => artifacts.refetch()}>
            Retry preview
          </Button>
        </div>
      ) : !artifacts.data ? (
        <p className="flex h-[620px] items-center justify-center text-sm text-slate-500">
          Loading circuit preview…
        </p>
      ) : (
        <PackagePreviewProvider
          value={{ circuitJson: artifacts.data.circuitJson }}
        >
          <PackageCircuitPreview view={view} />
          <KeepMountedView active={view === "bom"}>
            <Suspense
              fallback={
                <p className="flex h-[620px] items-center justify-center text-sm text-slate-500">
                  Loading BOM view…
                </p>
              }
            >
              <BOMView />
            </Suspense>
          </KeepMountedView>
          <KeepMountedView active={view === "simulation"}>
            <AnalogSimulationViewer
              circuitJson={artifacts.data.circuitJson}
              hideSchematic
              containerStyle={{ height: 620 }}
            />
          </KeepMountedView>
        </PackagePreviewProvider>
      )}
    </section>
  )
}
