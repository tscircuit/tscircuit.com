import type { ReactNode } from "react"
import { ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"

export function PowerReferencePreviewHeader({
  chip,
  datasheetUrl,
  manufacturer,
  action,
}: {
  chip: string
  datasheetUrl: string
  manufacturer?: string
  action?: ReactNode
}) {
  return (
    <div className="grid min-h-[72px] gap-3 px-5 py-4 [@container(min-width:760px)]:flex [@container(min-width:760px)]:flex-wrap [@container(min-width:760px)]:items-center [@container(min-width:760px)]:justify-between">
      <div>
        <h2
          id="design-preview-heading"
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight"
        >
          {chip}
        </h2>
        {manufacturer && (
          <p className="text-sm text-slate-600">{manufacturer}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          className="h-9 gap-1.5 px-2 text-xs sm:px-3 sm:text-sm"
          asChild
        >
          <a href={datasheetUrl} target="_blank" rel="noopener noreferrer">
            Datasheet
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </Button>
        {action}
      </div>
    </div>
  )
}
