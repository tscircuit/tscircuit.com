import { PcbStackupViewer } from "@tscircuit/pcb-stackup-viewer"
import { ErrorBoundary } from "react-error-boundary"
import { useCurrentPackageCircuitJson } from "../../hooks/use-current-package-circuit-json"

const LoadingStackup = () => (
  <div className="h-[620px] flex items-center justify-center" role="status">
    Loading PCB stackup…
  </div>
)

export default function StackupView() {
  const { circuitJson, isLoading, error } = useCurrentPackageCircuitJson()
  if (isLoading) return <LoadingStackup />
  if (error || !circuitJson)
    return (
      <div className="p-8 text-red-500" role="alert">
        {error || "Circuit JSON not available"}
      </div>
    )

  return (
    <div className="h-[620px] overflow-hidden rounded-md border border-gray-200 bg-white dark:border-[#30363d] dark:bg-[#0d1117]">
      <ErrorBoundary
        resetKeys={[circuitJson]}
        fallback={<div role="alert">Error loading PCB stackup</div>}
      >
        <PcbStackupViewer circuitJson={circuitJson} />
      </ErrorBoundary>
    </div>
  )
}
