import { PackagePreviewProvider } from "@/components/PackagePreviewScope"
import SchematicView from "@/components/ViewPackagePage/components/tab-views/schematic-view"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  getPowerDesignArtifactPaths,
  type PowerDesign,
  type PowerRequirements,
} from "@/lib/power-designer/catalog"
import { getPowerDesignMismatches } from "@/lib/power-designer/match"
import type { ColorOverrides } from "circuit-to-svg"
import type { AnyCircuitElement } from "circuit-json"
import { useState } from "react"
import { useQuery } from "react-query"
import { Link } from "wouter"

const tabStyle =
  "h-12 rounded-none border-b-2 border-transparent px-0 text-sm text-slate-500 shadow-none data-[state=active]:border-slate-900 data-[state=active]:bg-transparent data-[state=active]:text-slate-900 data-[state=active]:shadow-none"
const previewHeight = "max(340px, calc(100dvh - 340px))"
const schematicColors: ColorOverrides = {
  schematic: {
    background: "#ffffff",
    component_body: "#f8fafc",
    component_outline: "#334155",
    wire: "#2563eb",
    junction: "#2563eb",
    pin: "#64748b",
    pin_name: "#334155",
    pin_number: "#64748b",
    reference: "#0f172a",
    value: "#475569",
    label_local: "#334155",
    label_global: "#334155",
    net_name: "#475569",
  },
}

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
    !circuitJson.some((element) => element.type === "schematic_component")
  )
    throw new Error("Invalid circuit preview.")
  return { source, circuitJson }
}

export default function PowerDesignPreview({
  design,
  requirements,
}: { design: PowerDesign; requirements?: PowerRequirements }) {
  const artifacts = useQuery(
    ["powerDesignerArtifacts", design.id],
    () => loadPowerDesign(design),
    { staleTime: Infinity, retry: false, refetchOnWindowFocus: false },
  )
  const [copyStatus, setCopyStatus] = useState("")
  const [activeTab, setActiveTab] = useState("schematic")
  const [viewRevision, setViewRevision] = useState(0)
  const paths = getPowerDesignArtifactPaths(design.id)
  const mismatches = requirements
    ? getPowerDesignMismatches({ design, requirements })
    : []
  const comparison = requirements
    ? [
        {
          label: "Input (V)",
          requested: `${requirements.inputMinVolts}–${requirements.inputMaxVolts}`,
          reference: `${design.inputMinVolts}–${design.inputMaxVolts}`,
        },
        {
          label: "Output (V)",
          requested: requirements.outputVolts,
          reference: design.outputVolts,
        },
        {
          label: "Load (A)",
          requested: requirements.maxLoadAmps,
          reference: design.maxLoadAmps,
        },
      ]
    : []
  return (
    <section
      id="design-preview"
      aria-labelledby="design-preview-heading"
      className="min-w-0 bg-white"
    >
      <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2
          id="design-preview-heading"
          className="text-xl font-semibold tracking-tight"
        >
          {design.chip}
        </h2>
        <div className="flex items-center gap-4">
          <a
            href={paths.source}
            download={`${design.id}.tsx`}
            className="text-sm text-slate-600 underline-offset-4 hover:text-slate-950 hover:underline"
          >
            Download TSX
          </a>
          <Button
            disabled={!artifacts.data}
            aria-label="Copy TSX"
            className="h-9 min-w-24 rounded-md bg-blue-600 px-4 shadow-sm hover:bg-blue-700"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(artifacts.data!.source)
                setCopyStatus("TSX copied")
              } catch {
                setCopyStatus(
                  "Clipboard unavailable. Download TSX or copy from Source.",
                )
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
      {copyStatus && copyStatus !== "TSX copied" && (
        <p className="border-t border-slate-200 px-4 py-3 text-sm text-red-700">
          {copyStatus}
        </p>
      )}
      {!!mismatches.length && (
        <p
          role="note"
          aria-label="Requirements mismatch"
          className="border-t border-slate-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
        >
          <span className="font-medium">Outside requirements.</span>{" "}
          {mismatches.join(" ")}
        </p>
      )}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex items-center justify-between gap-3 border-y border-slate-200 px-5">
          <TabsList className="h-12 justify-start gap-4 rounded-none bg-transparent p-0">
            <TabsTrigger value="schematic" className={tabStyle}>
              Schematic
            </TabsTrigger>
            <TabsTrigger value="source" className={tabStyle}>
              Source
            </TabsTrigger>
            <TabsTrigger value="notes" className={tabStyle}>
              Details
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            {activeTab === "schematic" && (
              <Button
                variant="ghost"
                size="sm"
                aria-label="Fit schematic"
                className="h-8 rounded px-1 text-sm font-normal text-slate-600 hover:bg-transparent hover:text-blue-600"
                onClick={() => setViewRevision((revision) => revision + 1)}
              >
                Fit
              </Button>
            )}
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!artifacts.data}
                  aria-label="Expand schematic"
                  className="h-8 rounded px-1 text-sm font-normal text-slate-600 hover:bg-transparent hover:text-slate-950"
                >
                  Expand
                </Button>
              </DialogTrigger>
              <DialogContent
                aria-describedby={undefined}
                style={{
                  fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
                }}
                className="block w-[96vw] max-w-[96vw] overflow-hidden rounded-xl p-0 md:max-w-[96vw]"
              >
                <DialogTitle className="border-b border-slate-200 px-5 py-4 text-base">
                  {design.chip} schematic
                </DialogTitle>
                {artifacts.data && (
                  <PackagePreviewProvider
                    value={{ circuitJson: artifacts.data.circuitJson }}
                  >
                    <SchematicView
                      height="calc(90dvh - 57px)"
                      clickToInteractEnabled={false}
                      colorOverrides={schematicColors}
                    />
                  </PackagePreviewProvider>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
        {artifacts.isError ? (
          <div role="alert" className="space-y-4 p-6 text-sm">
            <p>Unable to load the circuit preview.</p>
            <Button variant="outline" onClick={() => artifacts.refetch()}>
              Retry preview
            </Button>
          </div>
        ) : !artifacts.data ? (
          <p
            style={{ height: previewHeight }}
            className="flex items-center justify-center text-sm text-slate-500"
          >
            Loading circuit preview…
          </p>
        ) : (
          <>
            <TabsContent value="schematic" className="mt-0">
              <PackagePreviewProvider
                value={{ circuitJson: artifacts.data.circuitJson }}
              >
                <SchematicView
                  key={viewRevision}
                  height={previewHeight}
                  clickToInteractEnabled={false}
                  colorOverrides={schematicColors}
                />
              </PackagePreviewProvider>
            </TabsContent>
            <TabsContent value="source" className="mt-0">
              <pre
                style={{ height: previewHeight }}
                className="overflow-auto bg-slate-950 p-5 text-xs leading-6 text-slate-100"
              >
                <code>{artifacts.data.source}</code>
              </pre>
            </TabsContent>
            <TabsContent
              value="notes"
              className="m-0 space-y-6 overflow-auto p-5 text-sm leading-6 text-slate-600"
              style={{ height: previewHeight }}
            >
              {!!comparison.length && (
                <table
                  aria-label="Requirement comparison"
                  className="w-full border-collapse text-sm tabular-nums"
                >
                  <thead>
                    <tr className="border-b border-slate-200 text-left font-medium text-slate-900">
                      <th className="pb-2 pr-4">Requirement</th>
                      <th className="pb-2 pr-4">Requested</th>
                      <th className="pb-2">Reference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.map((row) => (
                      <tr key={row.label} className="border-b border-slate-100">
                        <th className="py-2 pr-4 text-left font-normal">
                          {row.label}
                        </th>
                        <td className="py-2 pr-4">{row.requested}</td>
                        <td className="py-2">{row.reference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <dl className="space-y-5">
                <div>
                  <dt className="mb-1 font-medium text-slate-900">Topology</dt>
                  <dd>{design.topology}</dd>
                </div>
                <div>
                  <dt className="mb-1 font-medium text-slate-900">
                    Operating conditions
                  </dt>
                  <dd>{design.scopeNote}</dd>
                </div>
                <div>
                  <dt className="mb-1 font-medium text-slate-900">
                    Implementation
                  </dt>
                  <dd>{design.circuitNote}</dd>
                </div>
                <div>
                  <dt className="mb-1 font-medium text-slate-900">Reference</dt>
                  <dd>
                    <a
                      href={design.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4"
                    >
                      {design.sourceSection}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 font-medium text-slate-900">
                    Validation scope
                  </dt>
                  <dd>
                    Schematic transcription only; no measured performance or
                    hardware validation. PCB layout, rated component selection
                    and thermal review are required. Chip pad geometry is
                    included; passive footprints are illustrative.
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <Link
                  href={`/datasheets/${design.chip}`}
                  className="underline underline-offset-4"
                >
                  Datasheet lookup
                </Link>
                <Link
                  href={`/datasheets/${design.chip}/reference-designs`}
                  className="underline underline-offset-4"
                >
                  Public reference packages
                </Link>
              </div>
            </TabsContent>
          </>
        )}
      </Tabs>
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-5 py-3 text-[13px] text-slate-600">
        <a
          href={design.sourceUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Official design source"
          className="underline-offset-4 hover:text-slate-950 hover:underline"
        >
          TI · {design.sourceSection.split(" ")[0]}
        </a>
        <a
          href={paths.schematic}
          download
          className="underline-offset-4 hover:text-slate-950 hover:underline"
        >
          Download SVG
        </a>
      </div>
    </section>
  )
}
