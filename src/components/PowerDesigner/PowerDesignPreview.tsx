import { PackagePreviewProvider } from "@/components/PackagePreviewScope"
import SchematicView from "@/components/ViewPackagePage/components/tab-views/schematic-view"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  getPowerDesignArtifactPaths,
  type PowerDesign,
} from "@/lib/power-designer/catalog"
import type { AnyCircuitElement } from "circuit-json"
import { useEffect, useState } from "react"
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
  useEffect(() => {
    document
      .getElementById("design-preview")
      ?.scrollIntoView({ block: "start" })
  }, [design.id])
  const paths = getPowerDesignArtifactPaths(design.id)
  return (
    <Card id="design-preview" aria-labelledby="design-preview-heading">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle id="design-preview-heading">
            {design.chip} · {design.title}
          </CardTitle>
          <Link
            href="/power-designer"
            className="text-sm text-blue-600 hover:underline"
          >
            Close preview
          </Link>
        </div>
        <p className="text-sm text-gray-600">
          Editable schematic · fixed nominal output
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">{design.circuitNote}</p>
        <p className="text-sm text-gray-600">{design.scopeNote}</p>
        <a
          href={design.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="block text-sm text-blue-600 hover:underline"
        >
          Official design source: {design.sourceSection} ↗
        </a>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            disabled={!artifacts.data}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(artifacts.data!.source)
                setCopyStatus("TSX copied")
              } catch {
                setCopyStatus(
                  "Clipboard unavailable. Download TSX or copy the source below.",
                )
              }
            }}
          >
            Copy TSX
          </Button>
          <a
            href={paths.source}
            download={`${design.id}.tsx`}
            className="text-sm text-blue-600 hover:underline"
          >
            Download TSX
          </a>
          <a
            href={paths.schematic}
            download
            className="text-sm text-blue-600 hover:underline"
          >
            Download SVG
          </a>
          <Link
            href={`/datasheets/${design.chip}`}
            className="text-sm text-blue-600 hover:underline"
          >
            Datasheet lookup
          </Link>
          <Link
            href={`/datasheets/${design.chip}/reference-designs`}
            className="text-sm text-blue-600 hover:underline"
          >
            Public reference packages
          </Link>
        </div>
        <p role="status" className="text-sm text-gray-600">
          {copyStatus}
        </p>
        <p className="rounded-md bg-slate-50 p-3 text-sm text-gray-600">
          Schematic selection demo. Nominal limits come from the linked example;
          they are not measured performance of this transcription. PCB layout,
          component ratings, thermal design and hardware validation remain
          required. Chip pad geometry is included; passive footprints are
          illustrative.
        </p>
        {artifacts.isError ? (
          <div role="alert">
            <p>Unable to load the circuit preview.</p>
            <Button variant="outline" onClick={() => artifacts.refetch()}>
              Retry preview
            </Button>
          </div>
        ) : !artifacts.data ? (
          <p role="status">Loading circuit preview…</p>
        ) : (
          <>
            <PackagePreviewProvider
              value={{ circuitJson: artifacts.data.circuitJson }}
            >
              <SchematicView />
            </PackagePreviewProvider>
            <details>
              <summary className="cursor-pointer text-sm font-medium">
                View editable TSX
              </summary>
              <pre className="mt-3 max-h-96 overflow-auto rounded-md bg-slate-950 p-4 text-xs text-slate-50">
                <code>{artifacts.data.source}</code>
              </pre>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  )
}
