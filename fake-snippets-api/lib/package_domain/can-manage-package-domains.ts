import type { DbClient } from "fake-snippets-api/lib/db/db-client"
import type { Package } from "fake-snippets-api/lib/db/schema"

export const canManagePackageDomains = ({
  db,
  accountId,
  targetPackage,
}: {
  db: DbClient
  accountId: string
  targetPackage: Package
}): boolean =>
  targetPackage.creator_account_id === accountId ||
  db
    .getState()
    .orgAccounts.some(
      (oa) =>
        oa.account_id === accountId && oa.org_id === targetPackage.owner_org_id,
    )
