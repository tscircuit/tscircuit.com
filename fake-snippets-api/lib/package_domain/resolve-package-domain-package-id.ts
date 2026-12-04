import type { DbClient } from "fake-snippets-api/lib/db/db-client"

export const resolvePackageDomainPackageId = ({
  db,
  packageId,
  packageReleaseId,
  packageBuildId,
}: {
  db: DbClient
  packageId?: string | null
  packageReleaseId?: string | null
  packageBuildId?: string | null
}): string | null => {
  if (packageId) {
    return packageId
  }

  if (packageReleaseId) {
    const release = db.getPackageReleaseById(packageReleaseId)
    return release?.package_id ?? null
  }

  if (packageBuildId) {
    const build = db.getPackageBuildById(packageBuildId)
    if (build) {
      const release = db.getPackageReleaseById(build.package_release_id)
      return release?.package_id ?? null
    }
  }

  return null
}
