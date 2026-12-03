import { Link } from "wouter"
import { Button } from "@/components/ui/button"
import type { PowerRequirements } from "@/lib/power-designer/power-requirements"
import type { discoverPowerReferences } from "@/lib/power-designer/discover-power-references"
import { findMatchingPowerConfiguration } from "@/lib/power-designer/match-power-references"
import { getPowerReferenceUrl } from "@/lib/power-designer/get-power-reference-url"

export function PowerReferenceList({
  references,
  requirements,
  matchingCount,
  totalCount,
  showAll,
  selectedName,
  selectedFile,
  search,
  isLoading,
  isError,
  onRetry,
  onSelect,
  onToggleShowAll,
}: {
  references: Awaited<ReturnType<typeof discoverPowerReferences>>
  requirements?: PowerRequirements
  matchingCount: number
  totalCount: number
  showAll: boolean
  selectedName?: string
  selectedFile?: string
  search: string
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  onSelect: () => void
  onToggleShowAll: () => void
}) {
  return (
    <section aria-labelledby="matching-heading">
      <div className="flex h-14 items-center justify-between gap-3 border-b border-slate-200 px-5">
        <h2
          id="matching-heading"
          aria-live="polite"
          className="text-sm font-semibold"
        >
          {requirements && !showAll
            ? `${matchingCount} matching ${matchingCount === 1 ? "design" : "designs"}`
            : "Reference circuits"}
        </h2>
        {requirements && (
          <button
            type="button"
            className="rounded px-1 py-2 text-sm text-slate-600 underline-offset-4 hover:text-slate-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            onClick={onToggleShowAll}
          >
            {showAll
              ? `Matches (${matchingCount})`
              : `Browse all ${totalCount}`}
          </button>
        )}
      </div>
      {references.length > 0 && (
        <div
          aria-hidden="true"
          className="grid grid-cols-[1.2fr_1fr_.8fr_.65fr] gap-2 border-b border-slate-200 bg-slate-50/80 px-5 py-2.5 text-xs font-medium text-slate-600"
        >
          <span>Chip</span>
          <span className="text-right">Input (V)</span>
          <span className="text-right">Output (V)</span>
          <span className="text-right">Load (A)</span>
        </div>
      )}
      <div>
        {references.map((reference) => {
          const isSelected = reference.name === selectedName
          const configuration =
            isSelected && selectedFile
              ? reference.configurations.find(
                  (configuration) =>
                    configuration.circuitJsonPath === selectedFile,
                )
              : requirements && !showAll
                ? findMatchingPowerConfiguration({ reference, requirements })
                : undefined
          const limits = configuration ?? reference
          return (
            <Link
              key={reference.name}
              data-reference-id={reference.name}
              onClick={onSelect}
              href={getPowerReferenceUrl({
                name: reference.name,
                file: configuration?.circuitJsonPath,
                search,
              })}
              aria-label={`${reference.chip}, input ${limits.inputMinVolts} to ${limits.inputMaxVolts} volts, output ${limits.outputVolts} volts, maximum load ${limits.maxLoadAmps} amps`}
              aria-current={isSelected ? "true" : undefined}
              className={`grid min-h-12 grid-cols-[1.2fr_1fr_.8fr_.65fr] items-center gap-2 border-b border-slate-100 px-5 py-3.5 text-[13px] tabular-nums transition-colors last:border-b-0 hover:bg-slate-50 focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${isSelected ? "bg-blue-50 font-medium text-slate-900 shadow-[inset_3px_0_0_0_#2563eb]" : "text-slate-600"}`}
            >
              <span
                className={`font-medium ${isSelected ? "text-blue-700" : "text-slate-700"}`}
              >
                {reference.chip}
              </span>
              <span className="text-right">
                {limits.inputMinVolts}–{limits.inputMaxVolts}
              </span>
              <span className="text-right">{limits.outputVolts}</span>
              <span className="text-right">{limits.maxLoadAmps}</span>
            </Link>
          )
        })}
        {isLoading && (
          <p role="status" className="px-5 py-10 text-sm text-slate-600">
            Loading reference circuits…
          </p>
        )}
        {isError && (
          <div role="alert" className="space-y-3 px-5 py-6 text-sm">
            <p>Unable to load reference circuits.</p>
            <Button variant="outline" onClick={onRetry}>
              Retry catalog
            </Button>
          </div>
        )}
        {!isLoading && !isError && !references.length && (
          <p className="px-4 py-10 text-sm text-slate-600">
            {totalCount
              ? "No reference circuit matches all four requirements."
              : "No published power references were found."}
          </p>
        )}
      </div>
    </section>
  )
}
