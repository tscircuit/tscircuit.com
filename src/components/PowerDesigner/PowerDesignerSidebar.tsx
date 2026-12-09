import { PackageParameterPanel } from "@/components/PackageParameterPanel"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { usePackageConfiguration } from "@/hooks/use-package-configuration"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { findParameterVariant } from "@/lib/package-preview-parameters"
import type { discoverPowerReferences } from "@/lib/power-designer/discover-power-references"
import type { PowerRequirements } from "@/lib/power-designer/power-requirements"
import { type ReactNode, useState } from "react"
import { powerRequirementFields } from "./PowerRequirementsForm"

export function PowerDesignerSidebar({
  reference,
  configuration,
  form,
  onSelectionChange,
  children,
}: {
  reference?: Awaited<ReturnType<typeof discoverPowerReferences>>[number]
  configuration: ReturnType<typeof usePackageConfiguration>
  form: Record<keyof PowerRequirements, string>
  onSelectionChange: (selection: PackagePreviewSelection) => void
  children: ReactNode
}) {
  const [mode, setMode] = useState("find_circuits")
  const { manifest, variant, selection, releaseId } = configuration
  const canCustomize = Boolean(manifest?.parameters.length && variant)
  const limits = reference?.configurations.find(
    (circuit) => circuit.circuitJsonPath === variant?.circuitJsonPath,
  )
  const unavailable = Boolean(
    configuration.error ||
      (selection.release &&
        selection.release !== reference?.package_release_id) ||
      (manifest &&
        selection.file &&
        !manifest.variants.some(
          (circuit) => circuit.circuitJsonPath === selection.file,
        )),
  )
  return (
    <aside
      aria-label="Power Designer sidebar"
      className="h-[min(520px,65dvh)] min-h-0 min-w-0 overflow-y-auto border-b border-slate-200 bg-[#fafbfc] [scrollbar-gutter:stable] lg:h-auto lg:border-b-0 lg:border-r"
    >
      <Tabs
        value={canCustomize ? mode : "find_circuits"}
        onValueChange={setMode}
        className="flex min-h-full flex-col"
      >
        <div className="sticky top-0 z-10 bg-[#fafbfc] p-5 pb-0">
          <TabsList
            aria-label="Sidebar mode"
            className="grid w-full grid-cols-2"
          >
            <TabsTrigger value="find_circuits">Find circuits</TabsTrigger>
            <TabsTrigger value="parameters" disabled={!canCustomize}>
              Parameters
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="find_circuits" className="mt-0">
          {children}
        </TabsContent>
        <TabsContent
          value="parameters"
          className="mt-0 flex flex-1 flex-col data-[state=inactive]:hidden"
        >
          {reference && manifest && variant && (
            <>
              <div className="space-y-6 p-5">
                <div>
                  <h2 className="text-base font-semibold">{reference.chip}</h2>
                  {limits && (
                    <p className="mt-1 text-sm tabular-nums text-slate-500">
                      {limits.inputMinVolts}–{limits.inputMaxVolts} V input ·{" "}
                      {limits.maxLoadAmps} A
                    </p>
                  )}
                </div>
                <PackageParameterPanel
                  className="h-auto overflow-visible rounded-none border-0 bg-transparent p-0"
                  hideReset
                  hideHeading
                  manifest={manifest}
                  values={variant.values}
                  disabled={!configuration.circuitReady || unavailable}
                  onChange={(values) => {
                    const next = findParameterVariant(manifest, values)
                    if (next)
                      onSelectionChange({
                        ...selection,
                        release: releaseId,
                        file: next.circuitJsonPath,
                      })
                  }}
                />
              </div>
              <section
                aria-label="Current requirements"
                className="mt-auto border-t border-slate-200 p-5"
              >
                <h3 className="mb-3 text-sm font-semibold">Requirements</h3>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs tabular-nums">
                  {powerRequirementFields.map(({ id, shortLabel, unit }) => (
                    <div key={id}>
                      <dt className="text-slate-500">{shortLabel}</dt>
                      <dd className="mt-1 text-sm text-slate-700">
                        {form[id]} {unit}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </>
          )}
        </TabsContent>
      </Tabs>
    </aside>
  )
}
