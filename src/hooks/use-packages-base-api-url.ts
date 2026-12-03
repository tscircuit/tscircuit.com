import { getRegistryApiBaseUrl } from "@/lib/get-registry-api-base-url"

export const useApiBaseUrl = () => {
  return getRegistryApiBaseUrl({
    configuredUrl: import.meta.env.VITE_SNIPPETS_API_URL,
    isProduction: import.meta.env.PROD,
    useFakeApi: import.meta.env.VITE_USE_FAKE_API === "true",
  })
}
