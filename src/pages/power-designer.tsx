import Header from "@/components/Header"
import Footer from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  powerDesigns,
  type PowerRequirements,
} from "@/lib/power-designer/catalog"
import {
  getPowerDesignMismatches,
  matchPowerDesigns,
  validatePowerRequirements,
} from "@/lib/power-designer/match"
import { ArrowRight, Check, ChevronRight, Zap } from "lucide-react"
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
    shortLabel: "Minimum",
    unit: "V",
  },
  {
    id: "inputMaxVolts",
    label: "Input maximum (V)",
    shortLabel: "Maximum",
    unit: "V",
  },
  {
    id: "outputVolts",
    label: "Output voltage (V)",
    shortLabel: "Output voltage",
    unit: "V",
  },
  {
    id: "maxLoadAmps",
    label: "Maximum load (A)",
    shortLabel: "Maximum load",
    unit: "A",
  },
] as const
const presets = [
  { label: "12 V → 5 V", values: ["10", "14", "5", "1"] },
  { label: "Battery → 3.3 V", values: ["3.7", "4.2", "3.3", "0.5"] },
  { label: "3.3 V → 2.8 V", values: ["3.1", "3.6", "2.8", "0.2"] },
]

export default function PowerDesignerPage() {
  const [form, setForm] = useState({
    inputMinVolts: "10",
    inputMaxVolts: "14",
    outputVolts: "3.3",
    maxLoadAmps: "0.5",
  })
  const [requirements, setRequirements] = useState<PowerRequirements>()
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
  const selectedMatches =
    requirements && matches.some((design) => design.id === selected?.id)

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
    <div className="flex min-h-screen flex-col bg-slate-50/70">
      <Helmet>
        <title>Power Designer Demo - tscircuit</title>
      </Helmet>
      <Header />
      <main className="mx-auto w-full max-w-[1440px] flex-grow px-4 py-7 md:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2.5">
              <Zap className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Power Designer
              </h1>
              <span className="rounded border border-blue-100 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                Demo
              </span>
            </div>
            <p className="text-sm text-slate-500">
              From power requirements to an editable reference circuit.
            </p>
          </div>
          <span className="text-xs text-slate-500">
            5 curated circuits · source-backed limits
          </span>
        </div>

        <section
          aria-label="Power requirements"
          className="mb-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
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
            <div className="grid grid-cols-2 items-end gap-4 lg:grid-cols-[1fr_1fr_32px_1fr_1fr_auto]">
              {fields.map(({ id, label, shortLabel, unit }, index) => (
                <div
                  key={id}
                  className={index === 2 ? "lg:col-start-4" : undefined}
                >
                  <Label
                    htmlFor={id}
                    className="mb-2 block text-xs font-medium text-slate-600"
                  >
                    {index < 2
                      ? `Input ${shortLabel.toLowerCase()}`
                      : shortLabel}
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
                      className="h-11 pr-10 text-base tabular-nums"
                      onChange={(event) => {
                        setForm({ ...form, [id]: event.target.value })
                        setRequirements(undefined)
                        setShowAll(true)
                        setError(null)
                      }}
                    />
                    <span className="pointer-events-none absolute right-3 top-3 text-sm text-slate-400">
                      {unit}
                    </span>
                  </div>
                </div>
              ))}
              <ArrowRight
                aria-hidden="true"
                className="hidden h-5 w-5 self-end text-slate-300 lg:col-start-3 lg:row-start-1 lg:mb-3 lg:block"
              />
              <Button
                type="submit"
                className="col-span-2 h-11 gap-2 bg-blue-600 px-5 hover:bg-blue-700 lg:col-span-1"
              >
                Find circuits{" "}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            {error && (
              <p
                id="requirements-error"
                role="alert"
                className="mt-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="mr-1 text-slate-400">Try an example</span>
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="rounded-md border border-slate-200 px-2.5 py-1 text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                onClick={() => {
                  const [
                    inputMinVolts,
                    inputMaxVolts,
                    outputVolts,
                    maxLoadAmps,
                  ] = preset.values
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
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <section
            aria-labelledby="matching-heading"
            className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
          >
            <div className="border-b border-slate-100 px-4 py-4">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="matching-heading"
                  className="text-sm font-semibold text-slate-900"
                >
                  {requirements && !showAll
                    ? `${matches.length} matching ${matches.length === 1 ? "design" : "designs"}`
                    : "Reference circuits"}
                </h2>
                {requirements && (
                  <button
                    type="button"
                    className="text-xs font-medium text-blue-600 hover:underline"
                    onClick={() => setShowAll(!showAll)}
                  >
                    {showAll ? `Matches (${matches.length})` : "Browse all 5"}
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                {requirements && !showAll
                  ? "Matches cover all four requirements."
                  : "Select a circuit to inspect and reuse."}
              </p>
            </div>
            <div className="max-h-[360px] divide-y divide-slate-100 overflow-y-auto lg:max-h-none">
              {visibleDesigns.map((design) => (
                <Link
                  key={design.id}
                  href={`/power-designer?design=${design.id}`}
                  aria-current={selected?.id === design.id ? "true" : undefined}
                  className={`group block border-l-[3px] p-4 transition-colors ${selected?.id === design.id ? "border-blue-600 bg-blue-50/70" : "border-transparent hover:bg-slate-50"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">
                      {design.chip}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 ${selected?.id === design.id ? "text-blue-600" : "text-slate-300"}`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {design.topology}
                  </p>
                  <div className="mt-3 grid grid-cols-[1.4fr_1fr_0.8fr] gap-2 text-sm font-medium tabular-nums text-slate-700">
                    <span>
                      {design.inputMinVolts}–{design.inputMaxVolts} V
                    </span>
                    <span>{design.outputVolts} V</span>
                    <span>{design.maxLoadAmps} A</span>
                  </div>
                  <div className="mt-1 grid grid-cols-[1.4fr_1fr_0.8fr] gap-2 text-[10px] uppercase tracking-wide text-slate-400">
                    <span>Input</span>
                    <span>Output</span>
                    <span>Max load</span>
                  </div>
                </Link>
              ))}
              {!visibleDesigns.length && (
                <div className="px-4 py-7">
                  <p className="text-sm font-medium text-slate-800">
                    No reference circuit matches all four requirements.
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Try another output voltage or browse the five examples. This
                    catalog does not synthesize new circuits.
                  </p>
                </div>
              )}
            </div>
          </section>
          <div className="min-w-0 space-y-3">
            {selectedMatches && (
              <p className="flex items-start gap-2 rounded-md border border-green-100 bg-green-50 px-4 py-3 text-xs leading-5 text-green-800">
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Why it matches: {requirements.inputMinVolts}–
                  {requirements.inputMaxVolts} V input,{" "}
                  {requirements.outputVolts} V output and{" "}
                  {requirements.maxLoadAmps} A load fit this example's
                  documented limits.
                </span>
              </p>
            )}
            {requirements && selected && !selectedMatches && (
              <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                Browsing an example outside your requirements.{" "}
                {getPowerDesignMismatches({
                  design: selected,
                  requirements,
                }).join(" ")}
              </p>
            )}
            {selectedId && !selected && (
              <p role="alert" className="rounded-lg border bg-white p-6">
                That demo design is not in this catalog.
              </p>
            )}
            {selected ? (
              <Suspense
                fallback={
                  <div className="rounded-lg border bg-white p-8 text-sm text-slate-500">
                    Loading circuit preview…
                  </div>
                }
              >
                <PowerDesignPreview key={selected.id} design={selected} />
              </Suspense>
            ) : (
              !selectedId && (
                <div className="flex min-h-96 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 p-8 text-center">
                  <Zap
                    className="mb-4 h-7 w-7 text-slate-300"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-medium text-slate-700">
                    Find a different starting point
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-slate-500">
                    Adjust the requirements above, or browse all five reference
                    circuits.
                  </p>
                </div>
              )
            )}
          </div>
        </div>
        <p className="mt-5 text-xs leading-5 text-slate-400">
          Reference selection only. No live synthesis, simulation or performance
          ranking. Review component ratings, layout and thermal design before
          hardware use.
        </p>
      </main>
      <Footer />
    </div>
  )
}
