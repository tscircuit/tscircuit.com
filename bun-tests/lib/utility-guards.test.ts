import { describe, expect, test } from "bun:test"
import { decodeUrlHashToText } from "@/lib/decodeUrlHashToText"
import { fetchWithPackageCaching } from "@/lib/ts-lib-cache"
import { getStepDuration } from "@/lib/utils/getStepDuration"
import { getSafeRedirectTarget } from "@/lib/utils/handle-redirect"
import { isValidFileName } from "@/lib/utils/isValidFileName"
import { resolveRelativePath } from "@/lib/utils/resolveRelativePath"

describe("utility guards", () => {
  test("getSafeRedirectTarget blocks protocol-relative and backslash open redirects", () => {
    const originalWindow = (globalThis as { window?: unknown }).window
    ;(globalThis as { window?: unknown }).window = {
      location: { origin: "https://tscircuit.com" },
    }
    try {
      expect(getSafeRedirectTarget("//evil.com/phish")).toBeNull()
      expect(getSafeRedirectTarget("%2F%2Fevil.com%2Fphish")).toBeNull()
      expect(getSafeRedirectTarget("/\\evil.com")).toBeNull()
      expect(getSafeRedirectTarget("/editor\r\nSet-Cookie: a=b")).toBeNull()
      expect(getSafeRedirectTarget("/editor?package_id=123#pcb")).toBe(
        "/editor?package_id=123#pcb",
      )
      expect(
        getSafeRedirectTarget("https://tscircuit.com/dashboard?tab=recent"),
      ).toBe("/dashboard?tab=recent")
      expect(getSafeRedirectTarget("https://evil.com/steal")).toBeNull()
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as { window?: unknown }).window
      } else {
        ;(globalThis as { window?: unknown }).window = originalWindow
      }
    }
  })

  test("fetchWithPackageCaching uses Request.url and skips non-GET Request inputs", async () => {
    const originalFetch = globalThis.fetch
    const seenUrls: string[] = []
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const resolvedUrl =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url
      seenUrls.push(resolvedUrl)
      return new Response("export const x = 1", { status: 200 })
    }) as typeof fetch

    try {
      const request = new Request(
        "https://cdn.jsdelivr.net/npm/@tsci/seveibar.usb-c-flashlight/index.d.ts",
      )
      const res = await fetchWithPackageCaching(request)
      expect(res.ok).toBe(true)
      expect(seenUrls[0]).toContain(
        "/snippets/download?jsdelivr_resolve=false&jsdelivr_path=seveibar%2Fusb-c-flashlight%2Findex.d.ts",
      )

      const postReq = new Request(
        "https://cdn.jsdelivr.net/npm/@tsci/seveibar.usb-c-flashlight/index.d.ts",
        { method: "POST" },
      )
      await fetchWithPackageCaching(postReq)
      expect(seenUrls[1]).toBe(
        "https://cdn.jsdelivr.net/npm/@tsci/seveibar.usb-c-flashlight/index.d.ts",
      )
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  test("resolveRelativePath normalizes nested dot and parent segments", () => {
    expect(resolveRelativePath("./../foo.ts", "src/components/App.tsx")).toBe(
      "src/foo.ts",
    )
    expect(
      resolveRelativePath("../utils/../lib/foo.ts", "src/components/App.tsx"),
    ).toBe("src/lib/foo.ts")
    expect(resolveRelativePath("./a/./b.ts", "src/index.ts")).toBe("src/a/b.ts")
    expect(resolveRelativePath("..", "src/components/App.tsx")).toBe("src")
    expect(resolveRelativePath("./Button.tsx", "src/App.tsx")).toBe(
      "src/Button.tsx",
    )
  })

  test("isValidFileName rejects empty path segments, trailing slashes, and control chars", () => {
    expect(isValidFileName("/")).toBe(false)
    expect(isValidFileName("///")).toBe(false)
    expect(isValidFileName("src/")).toBe(false)
    expect(isValidFileName("src//Button.tsx")).toBe(false)
    expect(isValidFileName("bad\nname.tsx")).toBe(false)
    expect(isValidFileName("src/components/Button.tsx")).toBe(true)
    expect(isValidFileName("/index.tsx")).toBe(true)
  })

  test("decodeUrlHashToText returns null on malformed gzip hash payloads", () => {
    expect(
      decodeUrlHashToText(
        "https://tscircuit.com/#data:application/gzip;base64,!!!not-valid-base64!!!",
      ),
    ).toBeNull()
    expect(
      decodeUrlHashToText(
        "https://tscircuit.com/#data:application/gzip;base64,AAAA",
      ),
    ).toBeNull()
  })

  test("getStepDuration returns null for invalid dates and clamps negative durations", () => {
    expect(getStepDuration("not-a-date", "2026-01-01T00:00:10Z")).toBeNull()
    expect(getStepDuration("2026-01-01T00:00:10Z", "invalid")).toBeNull()
    expect(
      getStepDuration("2026-01-01T00:00:20Z", "2026-01-01T00:00:10Z"),
    ).toBe("0s")
    expect(
      getStepDuration("2026-01-01T00:00:10Z", "2026-01-01T00:00:25Z"),
    ).toBe("15s")
  })
})
