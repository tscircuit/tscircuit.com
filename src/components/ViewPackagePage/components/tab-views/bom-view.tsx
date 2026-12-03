import { BomTable } from "@tscircuit/runframe"
import { useCurrentPackageCircuitJson } from "../../hooks/use-current-package-circuit-json"

export default function BOMView() {
  const { circuitJson, isLoading, error } = useCurrentPackageCircuitJson()

  if (isLoading) {
    return (
      <div className="border border-gray-200 dark:border-[#30363d] rounded-md p-8 mb-4 bg-white dark:bg-[#0d1117] flex items-center justify-center h-[620px]">
        <p className="text-gray-500 dark:text-[#8b949e]">Loading BOM view...</p>
      </div>
    )
  }

  if (error || !circuitJson) {
    return (
      <div className="border border-gray-200 dark:border-[#30363d] rounded-md p-8 mb-4 bg-white dark:bg-[#0d1117] flex items-center justify-center">
        <p className="text-red-500 dark:text-red-400">
          {error || "Circuit JSON not available"}
        </p>
      </div>
    )
  }

  return (
    <div className="border border-gray-200 dark:border-[#30363d] rounded-md p-4 mb-4 bg-white dark:bg-[#0d1117] w-full h-[620px] overflow-y-scroll [&>div]:overflow-x-auto [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_th]:p-2 [&_th]:whitespace-nowrap [&_td]:p-2 [&_td]:whitespace-nowrap [&_tr]:border-b [&_tr]:border-gray-200 dark:[&_tr]:border-[#30363d]">
      <BomTable circuitJson={circuitJson} />
    </div>
  )
}
