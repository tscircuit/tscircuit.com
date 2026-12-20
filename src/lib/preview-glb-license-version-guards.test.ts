import { describe, expect, test } from "bun:test"
import type { PublicPackageRelease } from "fake-snippets-api/lib/db/schema"
import { getLicenseFromLicenseContent } from "./getLicenseFromLicenseContent"
import { findPackagePreviewGlb } from "./package-preview-glb"
import {
  getPreviewCircuitFiles,
  normalizePreviewPath,
} from "./preview-circuit-files"
import { isVersionOlderByTime } from "./utils/isVersionOlderByTime"

describe("preview-circuit-files", () => {
  test("trims and collapses duplicate slashes, excludes nested node_modules, and rejects bare .circuit.json dotfiles", () => {
    expect(normalizePreviewPath("  ./dist//circuit.json  ")).toBe(
      "dist/circuit.json",
    )
    const files = [
      { file_path: "  ./dist//circuit.json  " },
      { file_path: "packages/sub/node_modules/pkg/circuit.json" },
      { file_path: "dist/.circuit.json" },
      { file_path: ".circuit.json" },
      { file_path: "dist/board.circuit.json" },
    ]
    expect(getPreviewCircuitFiles(files)).toEqual([
      { file_path: "dist/board.circuit.json" },
      { file_path: "  ./dist//circuit.json  " },
    ])
  })
})

describe("findPackagePreviewGlb", () => {
  test("treats whitespace-only componentPath as omitted and normalizes padded/duplicate-slash paths", () => {
    const files = [
      { file_path: "  ./dist//index//3d.glb  ", package_file_id: "glb_1" },
    ]
    expect(findPackagePreviewGlb(files, "   ")).toEqual(files[0])
  })
})

describe("getLicenseFromLicenseContent", () => {
  test("recognizes Apache-2.0 licenses that reference https://www.apache.org/licenses/", () => {
    const apacheHttpsLicense = `
      Apache License
      Version 2.0, January 2004
      https://www.apache.org/licenses/LICENSE-2.0
      Subject to the following conditions, you may obtain a copy.
      Unless required by applicable law or agreed to in writing.
    `
    expect(getLicenseFromLicenseContent(apacheHttpsLicense)).toBe("Apache-2.0")
  })
})

describe("isVersionOlderByTime", () => {
  test("matches trimmed and v-prefixed version strings cleanly", () => {
    const releases = [
      {
        version: "1.0.0",
        created_at: "2026-01-01T00:00:00.000Z",
      },
      {
        version: "1.1.0",
        created_at: "2026-02-01T00:00:00.000Z",
      },
    ] as PublicPackageRelease[]

    expect(isVersionOlderByTime(" v1.0.0 ", "v1.1.0", releases)).toBe(true)
    expect(isVersionOlderByTime("v1.1.0", "1.0.0", releases)).toBe(false)
  })
})
