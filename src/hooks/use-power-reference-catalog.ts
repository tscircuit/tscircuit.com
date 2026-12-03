import { useQuery } from "react-query"
import { loadPowerReferenceCatalog } from "@/lib/power-designer/reference-catalog"
export function usePowerReferenceCatalog() {
  return useQuery(
    ["powerReferenceCatalog"],
    ({ signal }) => loadPowerReferenceCatalog(signal),
    { staleTime: Infinity, retry: false, refetchOnWindowFocus: false },
  )
}
