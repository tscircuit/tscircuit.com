import Header from "@/components/Header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { type PowerRequirements } from "@/lib/power-designer/catalog"
import {
  matchPowerDesigns,
  validatePowerRequirements,
} from "@/lib/power-designer/match"
import {
  loadPowerReferenceCatalog,
  getPowerReferenceUrl,
} from "@/lib/power-designer/reference-catalog"
import { usePackagePreviewSelection } from "@/hooks/use-package-preview-selection"
import { updatePackagePreviewSelection } from "@/lib/package-preview-selection"
import { useQuery } from "react-query"
import { lazy, Suspense, useState, useEffect, useRef, useCallback } from "react"
import { Helmet } from "react-helmet-async"
import { Link, useSearch } from "wouter"

const PowerDesignPreview = lazy(
  () => import("@/components/PowerDesigner/PowerDesignPreview"),
)
const fields = [
  {
    id: "inputMinVolts",
    label: "Input minimum (V)",
    shortLabel: "Input min",
    unit: "V",
  },
  {
    id: "inputMaxVolts",
    label: "Input maximum (V)",
    shortLabel: "Input max",
    unit: "V",
  },
  {
    id: "outputVolts",
    label: "Output voltage (V)",
    shortLabel: "Output",
    unit: "V",
  },
  {
    id: "maxLoadAmps",
    label: "Maximum load (A)",
    shortLabel: "Max load",
    unit: "A",
  },
] as const

export default function PowerDesignerPage() {
  const search = useSearch()
  const searchParams = new URLSearchParams(search)
  const selection = usePackagePreviewSelection()
  const revealPreview = useRef(false)
  const [revealRequest, setRevealRequest] = useState(0)
  const requestPreview = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) {
      revealPreview.current = true
      setRevealRequest((current) => current + 1)
    }
  }
  const revealSelectedPreview = useCallback(() => {
    if (!revealPreview.current) return
    revealPreview.current = false
    document
      .getElementById("design-preview")
      ?.scrollIntoView({ block: "start" })
    document
      .getElementById("design-preview-heading")
      ?.focus({ preventScroll: true })
  }, [])
  const catalog = useQuery(
    ["powerReferenceCatalog"],
    ({ signal }) => loadPowerReferenceCatalog(signal),
    { staleTime: Infinity, retry: false, refetchOnWindowFocus: false },
  )
  const powerDesigns = catalog.data ?? []
  const selectedId = searchParams.get("design")
  const linkedPackage = powerDesigns.find((design) => design.id === selectedId)
  const linkedConfiguration = linkedPackage?.configurations.find(
    (configuration) => configuration.circuitJsonPath === selection.file,
  )
  const urlForm = {
    inputMinVolts: searchParams.get("inputMinVolts") ?? "10",
    inputMaxVolts: searchParams.get("inputMaxVolts") ?? "14",
    outputVolts:
      searchParams.get("outputVolts") ??
      String(linkedConfiguration?.outputVolts ?? "3.3"),
    maxLoadAmps: searchParams.get("maxLoadAmps") ?? "0.5",
  }
  const [form, setForm] = useState(urlForm)
  const previousUrlForm = useRef(urlForm)
  useEffect(() => {
    const updates = Object.fromEntries(
      fields
        .filter(({ id }) => previousUrlForm.current[id] !== urlForm[id])
        .map(({ id }) => [id, urlForm[id]]),
    )
    previousUrlForm.current = urlForm
    if (Object.keys(updates).length)
      setForm((current) => ({ ...current, ...updates }))
  }, [
    urlForm.inputMinVolts,
    urlForm.inputMaxVolts,
    urlForm.outputVolts,
    urlForm.maxLoadAmps,
  ])
  const [requirements, setRequirements] = useState<PowerRequirements>()
  const [showAll, setShowAll] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isApplied = searchParams.get("matched") === "1"
  const browseAll = searchParams.get("browse") === "all"
  useEffect(() => {
    const next: PowerRequirements = {
      inputMinVolts: Number(urlForm.inputMinVolts),
      inputMaxVolts: Number(urlForm.inputMaxVolts),
      outputVolts: Number(urlForm.outputVolts),
      maxLoadAmps: Number(urlForm.maxLoadAmps),
    }
    setRequirements(
      isApplied && !validatePowerRequirements(next) ? next : undefined,
    )
    setShowAll(!isApplied || browseAll)
  }, [
    isApplied,
    browseAll,
    urlForm.inputMinVolts,
    urlForm.inputMaxVolts,
    urlForm.outputVolts,
    urlForm.maxLoadAmps,
  ])
  const matches = requirements
    ? matchPowerDesigns({
        designs: powerDesigns.flatMap((design) =>
          design.configurations.map((configuration) => ({
            ...design,
            ...configuration,
          })),
        ),
        requirements,
      })
    : []
  const visibleDesigns = showAll || !requirements ? powerDesigns : matches
  const selected = selectedId
    ? powerDesigns.find((design) => design.id === selectedId)
    : visibleDesigns[0]

  function findDesigns(next: PowerRequirements) {
    const validationError = validatePowerRequirements(next)
    setError(validationError)
    setRequirements(validationError ? undefined : next)
    if (validationError) return
    const nextMatches = matchPowerDesigns({
      designs: powerDesigns.flatMap((design) =>
        design.configurations.map((configuration) => ({
          ...design,
          ...configuration,
        })),
      ),
      requirements: next,
    })
    setShowAll(false)
    const match = nextMatches[0]
    if (match) requestPreview()
    updatePackagePreviewSelection(
      { file: match?.circuitJsonPath, view: "schematic" },
      {
        design: match?.id,
        matched: "1",
        browse: undefined,
        ...Object.fromEntries(
          Object.entries(next).map(([key, quantity]) => [
            key,
            String(quantity),
          ]),
        ),
      },
    )
  }

  return (
    <div
      data-power-designer-page
      className="min-h-screen bg-[#f5f6f8] text-slate-900"
    >
      <Helmet>
        <title>Power Designer Demo - tscircuit</title>
      </Helmet>
      <Header />
      <main
        className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8"
        style={{ fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif" }}
      >
        <div className="mb-5 flex h-9 items-center">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-slate-950">
            Power Designer
          </h1>
        </div>
        <div className="grid overflow-hidden rounded-md border border-slate-200 bg-white lg:h-[calc(100dvh-174px)] lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="min-h-0 min-w-0 border-b border-slate-200 bg-[#fafbfc] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:[scrollbar-gutter:stable]">
            <section
              aria-label="Power requirements"
              className="border-b border-slate-200 p-5"
            >
              <h2 className="mb-4 text-sm font-semibold text-slate-900">
                Requirements
              </h2>
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault()
                  findDesigns({
                    inputMinVolts: Number(form.inputMinVolts),
                    inputMaxVolts: Number(form.inputMaxVolts),
                    outputVolts: Number(form.outputVolts),
                    maxLoadAmps: Number(form.maxLoadAmps),
                  })
                }}
              >
                <div className="grid grid-cols-2 items-end gap-x-3 gap-y-4">
                  {fields.map(({ id, label, shortLabel, unit }) => (
                    <div key={id}>
                      <Label
                        htmlFor={id}
                        className="mb-2 block text-sm font-medium text-slate-600"
                      >
                        {shortLabel}
                      </Label>
                      <div className="relative">
                        <Input
                          id={id}
                          name={id}
                          aria-label={label}
                          type="number"
                          min="0"
                          step="any"
                          required
                          value={form[id]}
                          aria-invalid={Boolean(error)}
                          aria-describedby={
                            error ? "requirements-error" : undefined
                          }
                          className="h-10 rounded-md border-slate-200 bg-white pr-9 text-sm tabular-nums shadow-sm focus-visible:ring-blue-600"
                          onChange={(event) => {
                            setForm({ ...form, [id]: event.target.value })
                            setRequirements(undefined)
                            setShowAll(true)
                            setError(null)
                          }}
                        />
                        <span className="pointer-events-none absolute right-3 top-2.5 text-sm text-slate-500">
                          {unit}
                        </span>
                      </div>
                    </div>
                  ))}
                  <Button
                    disabled={!catalog.data}
                    type="submit"
                    className="col-span-2 mt-1 h-10 rounded-md bg-blue-600 px-5 shadow-none hover:bg-blue-700"
                  >
                    Find circuits
                  </Button>
                </div>
                {error && (
                  <p
                    id="requirements-error"
                    role="alert"
                    className="mt-3 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}
              </form>
            </section>
            <section aria-labelledby="matching-heading">
              <div className="flex h-14 items-center justify-between gap-3 border-b border-slate-200 px-5">
                <h2
                  id="matching-heading"
                  aria-live="polite"
                  className="text-sm font-semibold"
                >
                  {requirements && !showAll
                    ? `${matches.length} matching ${matches.length === 1 ? "design" : "designs"}`
                    : "Reference circuits"}
                </h2>
                {requirements && (
                  <button
                    type="button"
                    className="rounded px-1 py-2 text-sm text-slate-600 underline-offset-4 hover:text-slate-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    onClick={() => {
                      setShowAll(!showAll)
                      updatePackagePreviewSelection(selection, {
                        browse: showAll ? undefined : "all",
                      })
                    }}
                  >
                    {showAll
                      ? `Matches (${matches.length})`
                      : `Browse all ${powerDesigns.length}`}
                  </button>
                )}
              </div>
              {!!visibleDesigns.length && (
                <div
                  aria-hidden="true"
                  className="grid grid-cols-[1.2fr_1fr_.8fr_.65fr] gap-2 border-b border-slate-200 bg-slate-50/80 px-5 py-2.5 text-xs font-medium text-slate-600"
                >
                  <span>Circuit</span>
                  <span className="text-right">Input (V)</span>
                  <span className="text-right">Output (V)</span>
                  <span className="text-right">Load (A)</span>
                </div>
              )}
              <div>
                {visibleDesigns.map((reference) => {
                  const active =
                    reference.id === selected?.id && selection.file
                      ? reference.configurations.find(
                          (configuration) =>
                            configuration.circuitJsonPath === selection.file,
                        )
                      : undefined
                  const design = { ...reference, ...active }
                  return (
                    <Link
                      key={design.id}
                      data-reference-id={design.id}
                      onClick={requestPreview}
                      href={getPowerReferenceUrl({
                        id: design.id,
                        file:
                          "circuitJsonPath" in design
                            ? String(design.circuitJsonPath)
                            : undefined,
                        search,
                      })}
                      aria-label={`${design.chip}, input ${design.inputMinVolts} to ${design.inputMaxVolts} volts, output ${design.outputVolts} volts, maximum load ${design.maxLoadAmps} amps`}
                      aria-current={
                        selected?.id === design.id ? "true" : undefined
                      }
                      className={`grid min-h-12 grid-cols-[1.2fr_1fr_.8fr_.65fr] items-center gap-2 border-b border-slate-100 px-5 py-3.5 text-[13px] tabular-nums transition-colors last:border-b-0 hover:bg-slate-50 focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${selected?.id === design.id ? "bg-blue-50 font-medium text-slate-900 shadow-[inset_3px_0_0_0_#2563eb]" : "text-slate-600"}`}
                    >
                      <span
                        className={`font-medium ${selected?.id === design.id ? "text-blue-700" : "text-slate-700"}`}
                      >
                        {design.chip}
                      </span>
                      <span className="text-right">
                        {design.inputMinVolts}–{design.inputMaxVolts}
                      </span>
                      <span className="text-right">
                        {selected?.id === design.id && selection.file
                          ? (design.configurations.find(
                              (configuration) =>
                                configuration.circuitJsonPath ===
                                selection.file,
                            )?.outputVolts ?? design.outputVolts)
                          : design.outputVolts}
                      </span>
                      <span className="text-right">{design.maxLoadAmps}</span>
                    </Link>
                  )
                })}
                {catalog.isLoading && (
                  <p
                    role="status"
                    className="px-5 py-10 text-sm text-slate-600"
                  >
                    Loading reference circuits…
                  </p>
                )}
                {catalog.isError && (
                  <div role="alert" className="space-y-3 px-5 py-6 text-sm">
                    <p>Unable to load reference circuits.</p>
                    <Button variant="outline" onClick={() => catalog.refetch()}>
                      Retry catalog
                    </Button>
                  </div>
                )}
                {!catalog.isLoading &&
                  !catalog.isError &&
                  !visibleDesigns.length && (
                    <p className="px-4 py-10 text-sm text-slate-600">
                      No reference circuit matches all four requirements.
                    </p>
                  )}
              </div>
            </section>
          </div>
          <div className="min-h-0 min-w-0 bg-white lg:overflow-y-auto lg:[scrollbar-gutter:stable]">
            {!catalog.isLoading &&
              !catalog.isError &&
              selectedId &&
              !selected && (
                <p role="alert" className="p-6 text-sm">
                  That demo design is not in this catalog.
                </p>
              )}
            {selected && (
              <Suspense
                fallback={
                  <p className="p-6 text-sm text-slate-500">
                    Loading circuit preview…
                  </p>
                }
              >
                <PowerDesignPreview
                  key={selected.id}
                  design={selected}
                  selection={selection}
                  revealRequest={revealRequest}
                  onReady={revealSelectedPreview}
                  onSelectionChange={(next) => {
                    const configuration = selected.configurations.find(
                      (configuration) =>
                        configuration.circuitJsonPath === next.file,
                    )
                    const changed =
                      (next.file !== selection.file &&
                        Boolean(
                          selection.file ||
                            configuration?.outputVolts !== selected.outputVolts,
                        )) ||
                      Boolean(
                        selection.release && next.release !== selection.release,
                      )
                    if (changed && configuration) {
                      setForm((current) => ({
                        ...current,
                        outputVolts: String(configuration.outputVolts),
                      }))
                      setRequirements(undefined)
                      setShowAll(true)
                    }
                    updatePackagePreviewSelection(next, {
                      design: selected.id,
                      ...(changed && configuration
                        ? {
                            outputVolts: String(configuration.outputVolts),
                            matched: undefined,
                            browse: undefined,
                          }
                        : {}),
                    })
                  }}
                />
              </Suspense>
            )}
            {catalog.isLoading && (
              <div
                className="h-[760px] animate-pulse bg-slate-50"
                role="status"
                aria-label="Loading reference circuit"
              />
            )}
            {!catalog.isLoading &&
              !catalog.isError &&
              !selected &&
              !selectedId && (
                <div className="flex min-h-[560px] flex-col items-center justify-center gap-5 p-8">
                  <h2 className="text-lg font-medium text-slate-800">
                    No matching circuit
                  </h2>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAll(true)
                      updatePackagePreviewSelection(selection, {
                        browse: "all",
                      })
                    }}
                  >
                    Browse catalog
                  </Button>
                </div>
              )}
          </div>
        </div>
      </main>
    </div>
  )
}
