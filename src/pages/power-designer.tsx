import Header from "@/components/Header"
import Footer from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  powerDesigns,
  type PowerDesign,
  type PowerRequirements,
} from "@/lib/power-designer/catalog"
import {
  getPowerDesignMismatches,
  matchPowerDesigns,
  validatePowerRequirements,
} from "@/lib/power-designer/match"
import { lazy, Suspense, useState } from "react"
import { Helmet } from "react-helmet-async"
import { Link, useSearch } from "wouter"

const PowerDesignPreview = lazy(
  () => import("@/components/PowerDesigner/PowerDesignPreview"),
)
const fields = [
  { id: "inputMinVolts", label: "Input minimum (V)" },
  { id: "inputMaxVolts", label: "Input maximum (V)" },
  { id: "outputVolts", label: "Output voltage (V)" },
  { id: "maxLoadAmps", label: "Maximum load (A)" },
] as const

function PowerDesignCard({
  design,
  requirements,
  onUseExample,
}: {
  design: PowerDesign
  requirements?: PowerRequirements
  onUseExample: (design: PowerDesign) => void
}) {
  return (
    <Card>
      <CardHeader>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {design.topology} · {design.chip}
        </p>
        <CardTitle className="text-lg">{design.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-700">
          {design.inputMinVolts}–{design.inputMaxVolts} V in →{" "}
          {design.outputVolts} V out · up to {design.maxLoadAmps} A
        </p>
        {requirements && (
          <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">
            Why it matches: your full {requirements.inputMinVolts}–
            {requirements.inputMaxVolts} V input range fits, the nominal output
            is {requirements.outputVolts} V, and {requirements.maxLoadAmps} A is
            within the example's load envelope.
          </p>
        )}
        <p className="text-sm text-gray-500">{design.scopeNote}</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={`/power-designer?design=${design.id}`}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            View circuit & TSX →
          </Link>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onUseExample(design)}
          >
            Use example limits
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default function PowerDesignerPage() {
  const [form, setForm] = useState({
    inputMinVolts: "10",
    inputMaxVolts: "14",
    outputVolts: "3.3",
    maxLoadAmps: "0.5",
  })
  const [requirements, setRequirements] = useState<PowerRequirements>()
  const [error, setError] = useState<string | null>(null)
  const selectedId = new URLSearchParams(useSearch()).get("design")
  const selected = powerDesigns.find((design) => design.id === selectedId)
  const matches = requirements
    ? matchPowerDesigns({ designs: powerDesigns, requirements })
    : []
  return (
    <div className="flex min-h-screen flex-col">
      <Helmet>
        <title>Power Designer Demo - tscircuit</title>
      </Helmet>
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-grow space-y-8 px-4 py-8 md:px-12">
        <div className="max-w-3xl space-y-3">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            Power Designer · Demo
          </span>
          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Start with your power requirements.
          </h1>
          <p className="text-gray-600">
            Find an editable starting point from five curated reference
            circuits. Match an input range, nominal output and load to a
            documented example, then inspect the schematic and copy its TSX.
          </p>
          <p className="text-sm text-gray-500">
            Selection and reuse only. No live synthesis, simulation or
            performance ranking.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Your requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                const next = Object.fromEntries(
                  Object.entries(form).map(([id, quantity]) => [
                    id,
                    Number(quantity),
                  ]),
                ) as PowerRequirements
                const validationError = validatePowerRequirements(next)
                setError(validationError)
                setRequirements(validationError ? undefined : next)
              }}
              className="space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {fields.map(({ id, label }) => (
                  <div key={id} className="space-y-2">
                    <Label htmlFor={id}>{label}</Label>
                    <Input
                      id={id}
                      name={id}
                      type="number"
                      min="0"
                      step="any"
                      required
                      value={form[id]}
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "requirements-error" : undefined
                      }
                      onChange={(event) => {
                        setForm({ ...form, [id]: event.target.value })
                        setRequirements(undefined)
                        setError(null)
                      }}
                    />
                  </div>
                ))}
              </div>
              {error && (
                <p
                  id="requirements-error"
                  role="alert"
                  className="text-sm text-red-600"
                >
                  {error}
                </p>
              )}
              <Button type="submit">Find matching designs</Button>
            </form>
          </CardContent>
        </Card>
        <section
          aria-labelledby="matching-heading"
          aria-live="polite"
          className="space-y-4"
        >
          <h2 id="matching-heading" className="text-xl font-semibold">
            {requirements
              ? `${matches.length} matching ${matches.length === 1 ? "design" : "designs"}`
              : "Find your starting point"}
          </h2>
          {!requirements ? (
            <p className="text-sm text-gray-500">
              Submit your requirements, or try an example from the catalog
              below.
            </p>
          ) : matches.length ? (
            <div className="grid items-start gap-4 md:grid-cols-2">
              {matches.map((design) => (
                <PowerDesignCard
                  key={design.id}
                  design={design}
                  requirements={requirements}
                  onUseExample={(example) => {
                    setForm(
                      Object.fromEntries(
                        fields.map(({ id }) => [id, String(example[id])]),
                      ) as typeof form,
                    )
                    setRequirements(example)
                    setError(null)
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 p-5">
              <p className="font-medium">
                No reference circuit matches all four requirements.
              </p>
              <p className="mt-2 text-sm text-gray-600">
                This catalog is deliberately small. Changing the requirements
                may find a starting point; an unmatched request needs a
                separately reviewed design.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-600">
                {powerDesigns.map((design) => (
                  <li key={design.id}>
                    <strong>{design.chip}:</strong>{" "}
                    {getPowerDesignMismatches({ design, requirements }).join(
                      " ",
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        {selectedId &&
          (selected ? (
            <Suspense fallback={<p role="status">Loading design viewer…</p>}>
              <PowerDesignPreview key={selected.id} design={selected} />
            </Suspense>
          ) : (
            <p role="alert">
              That demo design is not in this catalog.{" "}
              <Link href="/power-designer" className="text-blue-600">
                Browse designs
              </Link>
            </p>
          ))}
        <section aria-labelledby="catalog-heading" className="space-y-4">
          <div>
            <h2 id="catalog-heading" className="text-xl font-semibold">
              Explore the five reference circuits
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Fixed nominal outputs. Limits belong to the cited example;
              changing TSX does not extend the match envelope.
            </p>
          </div>
          <div className="grid items-start gap-4 md:grid-cols-2">
            {powerDesigns.map((design) => (
              <PowerDesignCard
                key={design.id}
                design={design}
                onUseExample={(example) => {
                  setForm(
                    Object.fromEntries(
                      fields.map(({ id }) => [id, String(example[id])]),
                    ) as typeof form,
                  )
                  setRequirements(example)
                  setError(null)
                }}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
