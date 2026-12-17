import { SuspenseRunFrame } from "@/components/SuspenseRunFrame"
import { Button } from "@/components/ui/button"
import { encodeTextToUrlHash } from "@/lib/encodeTextToUrlHash"
import type { PowerExample } from "@/lib/power-designer/power-examples"
import { useEffect, useMemo, useState } from "react"
import { PowerReferencePreviewHeader } from "./PowerReferencePreviewHeader"

export function PowerExamplePreview({
  reference,
  view,
  onViewChange,
  onReady,
  revealRequest,
}: {
  reference: PowerExample
  view?: string
  onViewChange: (view: string) => void
  onReady: () => void
  revealRequest: number
}) {
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const fsMap = useMemo(
    () => ({ "index.tsx": reference.source }),
    [reference.source],
  )
  useEffect(() => {
    if (ready && !failed) onReady()
  }, [ready, failed, onReady, revealRequest])

  const tab =
    view === "3d"
      ? "cad"
      : view === "pcb" || view === "bom"
        ? view
        : "schematic"
  return (
    <section
      id="design-preview"
      aria-labelledby="design-preview-heading"
      aria-busy={!ready && !failed}
    >
      <PowerReferencePreviewHeader
        chip={reference.chip}
        datasheetUrl={reference.datasheetUrl}
        manufacturer={reference.manufacturer}
        action={
          <Button
            variant="outline"
            className="h-9 px-2 text-xs sm:px-3 sm:text-sm"
            asChild
          >
            <a
              href={encodeTextToUrlHash(reference.source)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Editor
            </a>
          </Button>
        }
      />
      <div className="border-t border-slate-200 px-5 pt-3">
        <p className="mb-3 text-sm text-slate-600">
          Reference schematic with an unrouted PCB layout.
        </p>
        <div data-preview-stage className="h-[620px] min-w-0 overflow-hidden">
          <SuspenseRunFrame
            fsMap={fsMap}
            mainComponentPath="index.tsx"
            showFileMenu={false}
            availableTabs={["schematic", "pcb", "cad", "bom", "errors"]}
            activeTab={failed ? "errors" : tab}
            onActiveTabChange={(next) => {
              if (next === "errors") setFailed(true)
              else if (
                next === "cad" ||
                next === "schematic" ||
                next === "pcb" ||
                next === "bom"
              ) {
                setFailed(false)
                onViewChange(next === "cad" ? "3d" : next)
              }
            }}
            onRenderFinished={() => setReady(true)}
            onError={() => setFailed(true)}
          />
        </div>
      </div>
    </section>
  )
}
