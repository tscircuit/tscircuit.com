import { useQuery } from "react-query"
import { discoverPowerReferences } from "@/lib/power-designer/discover"
import { useApiBaseUrl } from "./use-packages-base-api-url"
import { useGlobalStore } from "./use-global-store"

export function usePowerReferenceCatalog() {
  const apiBaseUrl = useApiBaseUrl()
  const token = useGlobalStore((state) => state.session?.token)
  return useQuery(
    ["powerReferenceCatalog", apiBaseUrl, token],
    async ({ signal }) => {
      const references = await discoverPowerReferences({
        request: async ({ route, body, searchParams }) => {
          const query = searchParams
            ? `?${new URLSearchParams(searchParams)}`
            : ""
          const response = await fetch(
            `${apiBaseUrl.replace(/\/$/, "")}/${route}${query}`,
            {
              method: body ? "POST" : "GET",
              signal,
              headers: {
                ...(body ? { "Content-Type": "application/json" } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              ...(body ? { body: JSON.stringify(body) } : {}),
            },
          )
          if (!response.ok)
            throw Object.assign(
              new Error(
                `Registry request failed: ${route} (HTTP ${response.status})`,
              ),
              { status: response.status },
            )
          return response.json()
        },
        isNotFound: (error) =>
          Boolean(
            error &&
              typeof error === "object" &&
              "status" in error &&
              error.status === 404,
          ),
      })
      return references.map((reference) => ({
        ...reference,
        id: reference.name,
      }))
    },
    { staleTime: 60_000, retry: false, refetchOnWindowFocus: false },
  )
}
