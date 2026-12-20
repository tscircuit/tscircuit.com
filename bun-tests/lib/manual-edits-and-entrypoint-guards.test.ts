import { describe, expect, test } from "bun:test"
import { base64ToBytes } from "@/lib/base64ToBytes"
import { getCircuitDiagnosticCounts } from "@/lib/get-circuit-diagnostic-counts"
import { handleManualEditsImportWithSupportForMultipleFiles } from "@/lib/handleManualEditsImportWithSupportForMultipleFiles"
import {
  findMainEntrypointFileFromTscircuitConfig,
  findPreviewComponentFileFromTscircuitConfig,
} from "@/lib/utils/findTargetFile"
import { isUuid } from "@/lib/utils/isUuid"

describe("handleManualEditsImportWithSupportForMultipleFiles", () => {
  test("updates the specified entrypointFileName and preserves self-closing JSX tags", () => {
    const updated: Array<{ filename: string; content: string }> = []
    const toasts: Array<{ title: string; variant?: string }> = []

    handleManualEditsImportWithSupportForMultipleFiles(
      {
        "src/board.circuit.tsx":
          'export default () => <board width="10mm" height="10mm" />',
      },
      (filename, content) => updated.push({ filename, content }),
      "src/board.circuit.tsx",
      (t) => toasts.push(t),
    )

    expect(updated).toHaveLength(1)
    expect(updated[0].filename).toBe("src/board.circuit.tsx")
    expect(updated[0].content).toContain(
      '<board width="10mm" height="10mm" manualEdits={manualEdits} />',
    )
    expect(updated[0].content).not.toContain("/ manualEdits=")
    expect(toasts[0]?.title).toBe("Manual Edits Imported")
  })

  test("reports an error toast when entrypointFileName does not exist", () => {
    const updated: string[] = []
    const toasts: Array<{ title: string; variant?: string }> = []

    handleManualEditsImportWithSupportForMultipleFiles(
      {},
      (filename) => updated.push(filename),
      "missing.tsx",
      (t) => toasts.push(t),
    )

    expect(updated).toHaveLength(0)
    expect(toasts[0]?.variant).toBe("destructive")
  })
})

describe("base64ToBytes", () => {
  test("decodes URL-safe, unpadded, and whitespace-containing base64", () => {
    const original = new Uint8Array([0xfb, 0xff, 0xfe, 0x01, 0x02])
    const std = Buffer.from(original).toString("base64")
    const urlSafeUnpadded = std
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")

    expect(Array.from(base64ToBytes(`  ${urlSafeUnpadded}\n`))).toEqual(
      Array.from(original),
    )
  })
})

describe("findTargetFile config path normalization", () => {
  test("normalizes leading slashes, repeated ./ prefixes, and backslashes", () => {
    const files = [
      {
        path: "tscircuit.config.json",
        content: JSON.stringify({
          mainEntrypoint: "/src\\board.tsx",
          previewComponentPath: "././src\\preview.tsx",
        }),
      },
      { path: "src/board.tsx", content: "" },
      { path: "src/preview.tsx", content: "" },
    ]

    expect(findMainEntrypointFileFromTscircuitConfig(files)?.path).toBe(
      "src/board.tsx",
    )
    expect(findPreviewComponentFileFromTscircuitConfig(files)?.path).toBe(
      "src/preview.tsx",
    )
  })
})

describe("isUuid", () => {
  test("rejects bare package_release_ prefix and malformed suffixes", () => {
    expect(isUuid("package_release_")).toBe(false)
    expect(isUuid("package_release_bad/path")).toBe(false)
    expect(isUuid("package_release_1234-abcd")).toBe(true)
    expect(isUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true)
  })
})

describe("getCircuitDiagnosticCounts", () => {
  test("ignores undefined, null, or empty warning_type and error_type fields", () => {
    expect(
      getCircuitDiagnosticCounts([
        { type: "pcb_trace", warning_type: undefined, error_type: null },
        { type: "pcb_component", warning_type: "", error_type: "" },
      ]),
    ).toEqual({ warnings: 0, errors: 0 })
  })
})
