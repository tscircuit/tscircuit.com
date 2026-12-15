import { resolveMarkdownImageUrl } from "@/lib/resolve-markdown-image-url"
import { expect, test } from "bun:test"
import { getPrivatePreviewUrl } from "@/lib/private-preview-url"

const api = "https://api.tscircuit.com"
const origin = "https://tscircuit.com"
const src = `${api}/package_files/view?package_release_id=123&file_path=dist%2Findex%2F3d.png`
const pkg = { is_private: true }

test("only private registry previews use a session", () => {
  expect(getPrivatePreviewUrl(src, pkg, api, origin)).toBe(src)
  expect(
    getPrivatePreviewUrl(src, { is_private: false }, api, origin),
  ).toBeUndefined()
  expect(
    getPrivatePreviewUrl(
      src,
      { ...pkg, public_dist_enabled: true },
      api,
      origin,
    ),
  ).toBeUndefined()
  const local = "/api/package_files/view?package_file_id=123"
  expect(getPrivatePreviewUrl(local, pkg, "/api/", origin)).toBe(origin + local)
})

test("never attach a session to other hosts or endpoints", () => {
  for (const url of [
    "https://api.tscircuit.com.example.org/package_files/view",
    "https://example.org/package_files/view",
    `${api}/package_files/download`,
    `${api}/package_files/view/extra`,
    "data:image/png;base64,eA==",
    "https://[invalid",
  ]) {
    expect(getPrivatePreviewUrl(url, pkg, api, origin)).toBeUndefined()
  }
})

test("relative README images in private packages use the authenticated view endpoint", () => {
  const opts = { packageReleaseId: "123", apiBaseUrl: api }
  const image = resolveMarkdownImageUrl("./__snapshots__/system.png", {
    ...opts,
    isPrivate: true,
  })
  expect(getPrivatePreviewUrl(image, pkg, api, origin)).toBe(
    `${api}/package_files/view?package_release_id=123&file_path=__snapshots__%2Fsystem.png`,
  )
  expect(resolveMarkdownImageUrl("top.png", opts)).toContain(
    "/package_files/download?",
  )
})
