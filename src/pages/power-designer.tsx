import Header from "@/components/Header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  powerDesigns,
  type PowerRequirements,
} from "@/lib/power-designer/catalog"
import {
  matchPowerDesigns,
  validatePowerRequirements,
} from "@/lib/power-designer/match"
import { lazy, Suspense, useState } from "react"
import { Helmet } from "react-helmet-async"
import { Link, useLocation, useSearch } from "wouter"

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
const presets = [
  { id: "12v-5v", label: "12 V → 5 V", values: ["10", "14", "5", "1"] },
  {
    id: "battery-3v3",
    label: "Battery → 3.3 V",
    values: ["3.7", "4.2", "3.3", "0.5"],
  },
  {
    id: "3v3-2v8",
    label: "3.3 V → 2.8 V",
    values: ["3.1", "3.6", "2.8", "0.2"],
  },
]

export default function PowerDesignerPage() {
  const [form, setForm] = useState({
    inputMinVolts: "10",
    inputMaxVolts: "14",
    outputVolts: "3.3",
    maxLoadAmps: "0.5",
  })
  const [requirements, setRequirements] = useState<PowerRequirements>()
  const [presetId, setPresetId] = useState("")
  const [showAll, setShowAll] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [, navigate] = useLocation()
  const selectedId = new URLSearchParams(useSearch()).get("design")
  const matches = requirements
    ? matchPowerDesigns({ designs: powerDesigns, requirements })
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
      designs: powerDesigns,
      requirements: next,
    })
    setShowAll(false)
    navigate(
      nextMatches[0]
        ? `/power-designer?design=${nextMatches[0].id}`
        : "/power-designer",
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
              <select
                aria-label="Preset"
                value={presetId}
                className="mb-4 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                onChange={(event) => {
                  const nextPreset = presets.find(
                    (preset) => preset.id === event.target.value,
                  )
                  setPresetId(event.target.value)
                  if (!nextPreset) return
                  const [
                    inputMinVolts,
                    inputMaxVolts,
                    outputVolts,
                    maxLoadAmps,
                  ] = nextPreset.values
                  setForm({
                    inputMinVolts,
                    inputMaxVolts,
                    outputVolts,
                    maxLoadAmps,
                  })
                  findDesigns({
                    inputMinVolts: Number(inputMinVolts),
                    inputMaxVolts: Number(inputMaxVolts),
                    outputVolts: Number(outputVolts),
                    maxLoadAmps: Number(maxLoadAmps),
                  })
                }}
              >
                <option value="">Custom requirements</option>
                {presets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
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
                            setPresetId("")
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
                    onClick={() => setShowAll(!showAll)}
                  >
                    {showAll ? `Matches (${matches.length})` : "Browse all 5"}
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
                {visibleDesigns.map((design) => (
                  <Link
                    key={design.id}
                    href={`/power-designer?design=${design.id}`}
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
                    <span className="text-right">{design.outputVolts}</span>
                    <span className="text-right">{design.maxLoadAmps}</span>
                  </Link>
                ))}
                {!visibleDesigns.length && (
                  <p className="px-4 py-10 text-sm text-slate-600">
                    No reference circuit matches all four requirements.
                  </p>
                )}
              </div>
            </section>
          </div>
          <div className="min-h-0 min-w-0 bg-white lg:overflow-y-auto lg:[scrollbar-gutter:stable]">
            {selectedId && !selected && (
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
                  requirements={requirements}
                />
              </Suspense>
            )}
            {!selected && !selectedId && (
              <div className="flex min-h-[560px] flex-col items-center justify-center gap-5 p-8">
                <h2 className="text-lg font-medium text-slate-800">
                  No matching circuit
                </h2>
                <Button variant="outline" onClick={() => setShowAll(true)}>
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
