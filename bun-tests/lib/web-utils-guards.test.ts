import { describe, expect, test } from "bun:test"
import { bytesToBase64 } from "@/lib/bytesToBase64"
import { normalizeSvgForSquareTile } from "@/lib/normalize-svg-for-tile"
import { resolveMarkdownImageUrl } from "@/lib/resolve-markdown-image-url"
import { formatTimeAgo } from "@/lib/utils/formatTimeAgo"
import { isComponentExported } from "@/lib/utils/isComponentExported"

describe("bytesToBase64", () => {
  test("encodes large buffers without exceeding the call stack", () => {
    const size = 1_000_000
    const bytes = new Uint8Array(size)
    for (let i = 0; i < size; i++) {
      bytes[i] = i & 0xff
    }

    const encoded = bytesToBase64(bytes)
    expect(encoded).toBe(Buffer.from(bytes).toString("base64"))
  })
})

describe("normalizeSvgForSquareTile", () => {
  test("replaces empty viewBox and preserveAspectRatio without duplicates and supports px units", () => {
    const svg =
      '<svg width="100px" height="50px" viewBox="" preserveAspectRatio=""><rect width="100" height="50" /></svg>'
    const normalized = normalizeSvgForSquareTile(svg)

    expect(normalized.match(/viewBox=/gi)).toHaveLength(1)
    expect(normalized).toContain('viewBox="0 0 100 50"')
    expect(normalized.match(/preserveAspectRatio=/gi)).toHaveLength(1)
    expect(normalized).toContain('preserveAspectRatio="xMidYMid meet"')
  })

  test("does not interpret replacement patterns like $& inside the opening svg tag", () => {
    const svg =
      '<svg data-label="$&" viewBox="0 0 10 10"><rect width="10" height="10" /></svg>'
    const normalized = normalizeSvgForSquareTile(svg)

    expect(normalized).toContain('data-label="$&"')
    expect(normalized.match(/<svg/gi)).toHaveLength(1)
  })
})

describe("resolveMarkdownImageUrl", () => {
  test("preserves whitespace-padded external URLs and normalizes leading slashes in filePath", () => {
    expect(
      resolveMarkdownImageUrl("  https://example.com/diagram.png  ", {
        packageReleaseId: "rel_123",
        apiBaseUrl: "https://api.tscircuit.com",
      }),
    ).toBe("  https://example.com/diagram.png  ")

    expect(
      resolveMarkdownImageUrl("diagram.png", {
        packageReleaseId: "rel_123",
        filePath: "/docs/README.md",
        apiBaseUrl: "https://api.tscircuit.com/",
      }),
    ).toBe(
      "https://api.tscircuit.com/package_files/download?package_release_id=rel_123&file_path=docs%2Fdiagram.png",
    )
  })
})

describe("formatTimeAgo", () => {
  test("returns an empty string for invalid date strings instead of NaNd ago", () => {
    expect(formatTimeAgo("")).toBe("")
    expect(formatTimeAgo("not-a-date")).toBe("")
    expect(formatTimeAgo("undefined")).toBe("")
  })
})

describe("isComponentExported", () => {
  test("recognizes typed const, async function, and named value exports while ignoring type-only exports", () => {
    expect(
      isComponentExported(
        "export const MyBoard: React.FC = () => <board width='10mm' height='10mm' />",
      ),
    ).toBe(true)
    expect(isComponentExported("export async function MyBoard() {}")).toBe(true)
    expect(isComponentExported("export { MyBoard }")).toBe(true)
    expect(isComponentExported("export { type MyProps }")).toBe(false)
    expect(isComponentExported("export type { MyProps }")).toBe(false)
  })
})
