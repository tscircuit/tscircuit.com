export function getRegistryApiBaseUrl({
  configuredUrl,
  isProduction,
  useFakeApi,
}: {
  configuredUrl?: string
  isProduction?: boolean
  useFakeApi?: boolean
}) {
  if (configuredUrl) return configuredUrl
  return isProduction && !useFakeApi ? "https://api.tscircuit.com" : "/api"
}
