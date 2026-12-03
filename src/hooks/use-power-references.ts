import { useQuery } from "react-query"
import { discoverPowerReferences } from "@/lib/power-designer/discover-power-references"
import { useAxios } from "./use-axios"
import { useApiBaseUrl } from "./use-packages-base-api-url"
import { useGlobalStore } from "./use-global-store"

export function usePowerReferences() {
  const axios = useAxios()
  const apiBaseUrl = useApiBaseUrl()
  const token = useGlobalStore((state) => state.session?.token)
  return useQuery(
    ["powerReferences", apiBaseUrl, token],
    () =>
      discoverPowerReferences({
        request: async ({ route, body, searchParams }) => {
          const response = body
            ? await axios.post<unknown>(`/${route}`, body)
            : await axios.get<unknown>(`/${route}`, { params: searchParams })
          return response.data
        },
        isNotFound: (error) =>
          Boolean(
            error &&
              typeof error === "object" &&
              "status" in error &&
              error.status === 404,
          ),
      }),
    { staleTime: 60_000, retry: false, refetchOnWindowFocus: false },
  )
}
