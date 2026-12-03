import { useQuery } from "react-query"
import { loadRegistryPowerReferenceCatalog } from "@/lib/power-designer/registry-reference-catalog"
import { useApiBaseUrl } from "./use-packages-base-api-url"
export function usePowerReferenceCatalog() {
  const apiBaseUrl = useApiBaseUrl()
  return useQuery(
    ["powerReferenceCatalog", apiBaseUrl],
    ({ signal }) => loadRegistryPowerReferenceCatalog({ apiBaseUrl, signal }),
    { staleTime: 60_000, retry: false, refetchOnWindowFocus: false },
  )
}
