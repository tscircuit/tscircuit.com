import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { Page } from "@playwright/test"

type BuiltReference = {
  id: string
  name: string
  rootUrl: string
}
type ReleaseFixture = {
  manifest: unknown
  files: { file_path: string; package_file_id: string }[]
}
const publicRoot = resolve(import.meta.dirname, "../../public")
const catalog: { packages: BuiltReference[] } = JSON.parse(
  await readFile(resolve(publicRoot, "power-designer/catalog.json"), "utf8"),
)
const references = await Promise.all(
  catalog.packages.map(async (design, index) => {
    const root = resolve(publicRoot, design.rootUrl.slice(1))
    const snapshot: ReleaseFixture = JSON.parse(
      await readFile(resolve(root, "release.json"), "utf8"),
    )
    const releaseId = `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`
    const packageId = `11111111-1111-4111-8111-${String(index + 1).padStart(12, "0")}`
    const files = await Promise.all(
      snapshot.files.map(async (file) => ({
        ...file,
        package_release_id: releaseId,
        package_file_id: `${releaseId}/${file.file_path}`,
        bytes: await readFile(resolve(root, file.file_path)),
      })),
    )
    const metadata = JSON.parse(
      (await readFile(resolve(root, "dist/power-reference.json"))).toString(),
    )
    return { ...design, packageId, releaseId, files, metadata }
  }),
)

/** Explicit contract fixtures for repeatable UI tests. Live deployment checks
 * set POWER_DESIGNER_LIVE_REGISTRY=1 and do not install these responses. */
export function getPowerReferenceFixtureRoute({
  id,
  route,
  filePath,
}: {
  id: string
  route: "get" | "download"
  filePath: string
}) {
  const reference = references.find((reference) => reference.id === id)!
  const file = reference.files.find((file) => file.file_path === filePath)!
  return (url: URL) =>
    url.pathname.endsWith(`/package_files/${route}`) &&
    url.searchParams.get("package_file_id") === file.package_file_id
}

export async function installPowerReferenceRegistryFixture(page: Page) {
  await page.route(
    /\/(?:datasheets\/list_reference_designs|packages\/get|package_releases\/get|package_files\/(?:get|list|download))(?:\?|$)/,
    async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      const params = {
        ...Object.fromEntries(url.searchParams),
        ...(request.method() === "POST" ? request.postDataJSON() : {}),
      }
      if (url.pathname.endsWith("/datasheets/list_reference_designs"))
        return route.fulfill({
          json: {
            reference_designs: references
              .filter(
                (reference) => reference.metadata.chip === params.chip_name,
              )
              .map((reference) => ({
                name: reference.name,
                package_release_id: reference.releaseId,
              })),
          },
        })
      if (url.pathname.endsWith("/packages/get")) {
        const reference = references.find(
          (reference) => reference.name === params.name,
        )
        if (reference)
          return route.fulfill({
            json: {
              package: {
                package_id: reference.packageId,
                name: reference.name,
                last_built_release_id: reference.releaseId,
                latest_package_release_id: reference.releaseId,
                owner_github_username: "shibosoftwaredev",
                is_public: true,
                is_private: false,
                is_unlisted: false,
              },
            },
          })
      }
      if (url.pathname.endsWith("/package_releases/get")) {
        const reference = references.find(
          (reference) => reference.releaseId === params.package_release_id,
        )
        if (reference)
          return route.fulfill({
            json: {
              package_release: {
                package_release_id: reference.releaseId,
                package_id: reference.packageId,
                version: "1.0.0",
                is_latest: true,
              },
            },
          })
      }
      if (url.pathname.endsWith("/package_files/list")) {
        const reference = references.find(
          (reference) => reference.releaseId === params.package_release_id,
        )
        if (reference)
          return route.fulfill({
            json: {
              package_files: reference.files.map(({ bytes, ...file }) => file),
            },
          })
      }
      if (
        url.pathname.endsWith("/package_files/get") ||
        url.pathname.endsWith("/package_files/download")
      ) {
        const file = references
          .flatMap((reference) => reference.files)
          .find((file) =>
            params.package_file_id
              ? file.package_file_id === params.package_file_id
              : file.package_release_id === params.package_release_id &&
                file.file_path === params.file_path,
          )
        if (file) {
          if (url.pathname.endsWith("/get"))
            return route.fulfill({
              json: {
                package_file: {
                  file_path: file.file_path,
                  package_file_id: file.package_file_id,
                  content_text: file.bytes.toString(),
                },
              },
            })
          return route.fulfill({
            body: file.bytes,
            contentType: "application/octet-stream",
          })
        }
      }
      await route.fallback()
    },
  )
}
