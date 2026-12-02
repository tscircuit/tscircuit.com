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
import { Copy, Download, ExternalLink, Maximize2 } from "lucide-react"
import {
  getPowerDesignArtifactPaths,
  type PowerDesign,
} from "@/lib/power-designer/catalog"
import type { AnyCircuitElement } from "circuit-json"
import { useState } from "react"
import { useQuery } from "react-query"
import { Link } from "wouter"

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
}: { design: PowerDesign }) {
  const artifacts = useQuery(
    ["powerDesignerArtifacts", design.id],
    () => loadPowerDesign(design),
    {
      staleTime: Infinity,
      retry: false,
      refetchOnWindowFocus: false,
    },
  )
  const [copyStatus, setCopyStatus] = useState("")
  const paths = getPowerDesignArtifactPaths(design.id)
  return (
    <section
      id="design-preview"
      aria-labelledby="design-preview-heading"
      className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <h2
            id="design-preview-heading"
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            {design.chip}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{design.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={paths.source}
            download={`${design.id}.tsx`}
            aria-label="Download TSX"
            title="Download TSX"
            className="rounded-md border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </a>
          <Button
            className="gap-2 bg-blue-600 hover:bg-blue-700"
            disabled={!artifacts.data}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(artifacts.data!.source)
                setCopyStatus("TSX copied")
              } catch {
                setCopyStatus(
                  "Clipboard unavailable. Download TSX or copy from the Source tab.",
                )
              }
            }}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy TSX
          </Button>
        </div>
      </div>
      <p
        role="status"
        className={
          copyStatus
            ? "border-t border-blue-100 bg-blue-50 px-5 py-2 text-xs text-blue-700"
            : "sr-only"
        }
      >
        {copyStatus}
      </p>
      <Tabs defaultValue="schematic" className="w-full">
        <div className="flex items-center justify-between gap-3 border-y border-slate-200 bg-slate-50/70 px-4 py-2">
          <TabsList className="h-8 bg-transparent p-0">
            <TabsTrigger value="schematic" className="text-xs">
              Schematic
            </TabsTrigger>
            <TabsTrigger value="source" className="text-xs">
              Source
            </TabsTrigger>
            <TabsTrigger value="notes" className="text-xs">
              Design notes
            </TabsTrigger>
          </TabsList>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                disabled={!artifacts.data}
                className="h-8 gap-1.5 px-2 text-xs text-slate-500"
                aria-label="Expand schematic"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Expand</span>
              </Button>
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="block w-[96vw] max-w-[96vw] overflow-hidden p-0 md:max-w-[96vw]"
            >
              <DialogTitle className="border-b px-5 py-4 text-base">
                {design.chip} schematic
              </DialogTitle>
              {artifacts.data && (
                <PackagePreviewProvider
                  value={{ circuitJson: artifacts.data.circuitJson }}
                >
                  <SchematicView
                    height="calc(90dvh - 57px)"
                    clickToInteractEnabled={false}
                  />
                </PackagePreviewProvider>
              )}
            </DialogContent>
          </Dialog>
        </div>
        {artifacts.isError ? (
          <div role="alert" className="space-y-4 p-6 text-sm">
            <p>Unable to load the circuit preview.</p>
            <Button variant="outline" onClick={() => artifacts.refetch()}>
              Retry preview
            </Button>
          </div>
        ) : !artifacts.data ? (
          <p className="flex h-[460px] items-center justify-center text-sm text-slate-400">
            Loading circuit preview…
          </p>
        ) : (
          <>
            <TabsContent value="schematic" className="mt-0">
              <PackagePreviewProvider
                value={{ circuitJson: artifacts.data.circuitJson }}
              >
                <SchematicView height={460} clickToInteractEnabled={false} />
              </PackagePreviewProvider>
            </TabsContent>
            <TabsContent value="source" className="mt-0">
              <pre className="h-[460px] overflow-auto bg-slate-950 p-5 text-xs leading-6 text-slate-100">
                <code>{artifacts.data.source}</code>
              </pre>
            </TabsContent>
            <TabsContent
              value="notes"
              className="m-0 min-h-[460px] space-y-6 p-5 text-sm leading-6 text-slate-600"
            >
              <div>
                <h3 className="mb-1 font-medium text-slate-900">
                  Circuit implementation
                </h3>
                <p>{design.circuitNote}</p>
              </div>
              <div>
                <h3 className="mb-1 font-medium text-slate-900">
                  Documented operating range
                </h3>
                <p>{design.scopeNote}</p>
              </div>
              <div>
                <h3 className="mb-1 font-medium text-slate-900">
                  Before building hardware
                </h3>
                <p>
                  Limits describe the linked design example, not measured
                  performance of this transcription. PCB layout, component
                  ratings, thermal design and hardware validation remain
                  required. Chip pad geometry is included; passive footprints
                  are illustrative.
                </p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-blue-600">
                <a href={paths.schematic} download className="hover:underline">
                  Download SVG
                </a>
                <Link
                  href={`/datasheets/${design.chip}`}
                  className="hover:underline"
                >
                  Datasheet lookup
                </Link>
                <Link
                  href={`/datasheets/${design.chip}/reference-designs`}
                  className="hover:underline"
                >
                  Public reference packages
                </Link>
              </div>
            </TabsContent>
          </>
        )}
      </Tabs>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-[11px] text-slate-400">
        <a
          href={design.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-w-0 items-center gap-1.5 text-slate-500 hover:text-blue-600"
        >
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Official design source: {design.sourceSection}</span>
        </a>
        <span>Schematic reference · hardware review required</span>
      </div>
    </section>
  )
}
