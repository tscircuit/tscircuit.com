import type { PublicPackageRelease } from "fake-snippets-api/lib/db/schema"

const normalizeVersion = (version: string) => version.trim().replace(/^v/i, "")

export const isVersionOlderByTime = (
  currentVersion: string,
  latestVersion: string,
  releases: PublicPackageRelease[],
): boolean => {
  const normalizedCurrent = normalizeVersion(currentVersion)
  const normalizedLatest = normalizeVersion(latestVersion)
  const currentRelease =
    releases.find((r) => r.version === currentVersion) ??
    releases.find(
      (r) =>
        typeof r.version === "string" &&
        normalizeVersion(r.version) === normalizedCurrent,
    )
  const latestRelease =
    releases.find((r) => r.version === latestVersion) ??
    releases.find(
      (r) =>
        typeof r.version === "string" &&
        normalizeVersion(r.version) === normalizedLatest,
    )
  if (!currentRelease || !latestRelease) return false
  const currentTime = new Date(currentRelease.created_at).getTime()
  const latestTime = new Date(latestRelease.created_at).getTime()
  if (!Number.isFinite(currentTime) || !Number.isFinite(latestTime)) {
    return false
  }
  return currentTime < latestTime
}
