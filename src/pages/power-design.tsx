import { PowerExamplePreview } from "@/components/PowerDesigner/PowerExamplePreview"
import { PowerReferenceList } from "@/components/PowerDesigner/PowerReferenceList"
import PowerReferencePreview from "@/components/PowerDesigner/PowerReferencePreview"
import { PowerReferencePreviewSkeleton } from "@/components/PowerDesigner/PowerReferencePreviewSkeleton"
import {
  PowerRequirementsForm,
  powerRequirementFields,
} from "@/components/PowerDesigner/PowerRequirementsForm"
import Header from "@/components/Header"
import { Button } from "@/components/ui/button"
import {
  validatePowerRequirements,
  type PowerRequirements,
} from "@/lib/power-designer/power-requirements"
import {
  matchPowerReferences,
  findMatchingPowerConfiguration,
} from "@/lib/power-designer/match-power-references"
import { usePackagePreviewSelection } from "@/hooks/use-package-preview-selection"
import { usePackageConfiguration } from "@/hooks/use-package-configuration"
import { getCircuitPreviewViews } from "@/lib/get-circuit-preview-views"
import {
  updatePackagePreviewSelection,
  type PackagePreviewSelection,
} from "@/lib/package-preview-selection"
import {
  powerExamples,
  type PowerReference,
} from "@/lib/power-designer/power-examples"
import { usePowerReferences } from "@/hooks/use-power-references"
import { useState, useEffect, useRef, useCallback } from "react"
import { Helmet } from "react-helmet-async"
import { useSearch } from "wouter"

export default function PowerDesignPage() {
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
  const powerReferences = usePowerReferences()
  const references: PowerReference[] = powerReferences.isLoading
    ? []
    : [...(powerReferences.data ?? []), ...powerExamples]
  const selectedName = searchParams.get("design")
  const linkedPackage = references.find(
    (reference) => reference.name === selectedName,
  )
  const linkedConfiguration = linkedPackage?.configurations.find(
    (configuration) =>
      selection.file && configuration.circuitJsonPath === selection.file,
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
      powerRequirementFields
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
    ? matchPowerReferences({
        references,
        requirements,
      })
    : []
  const visibleReferences = showAll || !requirements ? references : matches
  const selected = selectedName
    ? references.find((reference) => reference.name === selectedName)
    : visibleReferences[0]
  const published =
    selected && "package_release_id" in selected ? selected : undefined
  const configuration = usePackageConfiguration({
    name: published?.name ?? "",
    selection: published
      ? {
          ...selection,
          release: selection.release || published.package_release_id,
        }
      : {},
  })
  const onSelectionChange = useCallback(
    (next: PackagePreviewSelection) => {
      if (!published) return
      const circuit = configuration.circuitBundle?.[next.file ?? ""]
      const nextSelection = {
        ...next,
        view:
          circuit &&
          !getCircuitPreviewViews(circuit).some((item) => item.id === next.view)
            ? "schematic"
            : next.view,
      }
      const nextConfiguration = published.configurations.find(
        (circuit) => circuit.circuitJsonPath === nextSelection.file,
      )
      const changed =
        (nextSelection.file !== selection.file &&
          Boolean(
            selection.file ||
              nextConfiguration?.outputVolts !== published.outputVolts,
          )) ||
        Boolean(
          selection.release && nextSelection.release !== selection.release,
        )
      if (changed && nextConfiguration) {
        setForm((current) => ({
          ...current,
          outputVolts: String(nextConfiguration.outputVolts),
        }))
        setRequirements(undefined)
        setShowAll(true)
      }
      updatePackagePreviewSelection(nextSelection, {
        design: published.name,
        ...(changed && nextConfiguration
          ? {
              outputVolts: String(nextConfiguration.outputVolts),
              matched: undefined,
              browse: undefined,
            }
          : {}),
      })
    },
    [published, selection.file, selection.release, configuration.circuitBundle],
  )

  function findReferences(next: PowerRequirements) {
    const validationError = validatePowerRequirements(next)
    setError(validationError)
    setRequirements(validationError ? undefined : next)
    if (validationError) return
    const nextMatches = matchPowerReferences({
      references,
      requirements: next,
    })
    setShowAll(false)
    const match = nextMatches[0]
    const configuration = match
      ? findMatchingPowerConfiguration({ reference: match, requirements: next })
      : undefined
    if (match) requestPreview()
    updatePackagePreviewSelection(
      { file: configuration?.circuitJsonPath, view: "schematic" },
      {
        design: match?.name,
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
      data-power-design-page
      className="min-h-screen bg-[#f5f6f8] text-slate-900"
    >
      <Helmet>
        <title>Power Design - tscircuit</title>
      </Helmet>
      <Header />
      <main
        className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8"
        style={{ fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif" }}
      >
        <div className="mb-5 flex h-9 items-center">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-slate-950">
            Power Design
          </h1>
        </div>
        <div className="grid overflow-hidden rounded-md border border-slate-200 bg-white lg:h-[calc(100dvh-174px)] lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="min-h-0 min-w-0 border-b border-slate-200 bg-[#fafbfc] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:[scrollbar-gutter:stable]">
            <section
              aria-label="Power Requirements"
              className="border-b border-slate-200 p-5"
            >
              <h2 className="mb-4 text-sm font-semibold text-slate-900">
                Requirements
              </h2>
              <PowerRequirementsForm
                form={form}
                onChange={(next) => {
                  setForm(next)
                  setRequirements(undefined)
                  setShowAll(true)
                  setError(null)
                }}
                onSubmit={findReferences}
                disabled={powerReferences.isLoading || !references.length}
                error={error}
              />
            </section>
            <PowerReferenceList
              references={visibleReferences}
              requirements={requirements}
              matchingCount={matches.length}
              totalCount={references.length}
              showAll={showAll}
              selectedName={selected?.name}
              selectedFile={selection.file}
              search={search}
              isLoading={powerReferences.isLoading}
              isError={powerReferences.isError}
              onRetry={() => void powerReferences.refetch()}
              onToggleShowAll={() => {
                setShowAll(!showAll)
                updatePackagePreviewSelection(selection, {
                  browse: showAll ? undefined : "all",
                })
              }}
            />
          </div>
          <div className="min-h-0 min-w-0 bg-white lg:overflow-y-auto lg:[scrollbar-gutter:stable]">
            {!powerReferences.isLoading &&
              !powerReferences.isError &&
              selectedName &&
              !selected && (
                <p role="alert" className="p-6 text-sm">
                  That reference is unavailable in this catalog.
                </p>
              )}
            {published && (
              <PowerReferencePreview
                key={published.name}
                reference={published}
                configuration={configuration}
                selection={selection}
                revealRequest={revealRequest}
                onReady={revealSelectedPreview}
                onSelectionChange={onSelectionChange}
              />
            )}
            {selected && "source" in selected && (
              <PowerExamplePreview
                key={selected.name}
                reference={selected}
                view={selection.view}
                onViewChange={(view) =>
                  updatePackagePreviewSelection(
                    { view },
                    { design: selected.name },
                  )
                }
                onReady={revealSelectedPreview}
                revealRequest={revealRequest}
              />
            )}
            {powerReferences.isLoading && <PowerReferencePreviewSkeleton />}
            {!powerReferences.isLoading && !selected && !selectedName && (
              <div className="flex min-h-[560px] flex-col items-center justify-center gap-5 p-8">
                <h2 className="text-lg font-medium text-slate-800">
                  No Matching Circuit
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
                  Browse Catalog
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
