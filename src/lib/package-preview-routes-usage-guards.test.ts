import { describe, expect, test } from "bun:test"
import { isDownloadOnlyPackageFile } from "./is-download-only-package-file"
import { getPackageFileUrl, getPackagePreviewUrl } from "./package-file-routes"
import { readPackagePreviewSelection } from "./package-preview-selection"
import { getPackageUsage } from "./package-usage"

describe("isDownloadOnlyPackageFile", () => {
  test("does not treat extensionless step/stp filenames or dotfiles as STEP assets", () => {
    expect(isDownloadOnlyPackageFile("step")).toBe(false)
    expect(isDownloadOnlyPackageFile("stp")).toBe(false)
    expect(isDownloadOnlyPackageFile("models/step")).toBe(false)
    expect(isDownloadOnlyPackageFile(".step")).toBe(false)
    expect(isDownloadOnlyPackageFile("assets/model.STEP ")).toBe(true)
    expect(isDownloadOnlyPackageFile("assets\\model.stp")).toBe(true)
  })
})

describe("readPackagePreviewSelection", () => {
  test("extracts query parameters from full paths and ignores empty parameter values", () => {
    expect(
      readPackagePreviewSelection(
        "/seveibar/my-board?package_release_id=rel_1&preview_file=dist/circuit.json#pcb",
      ),
    ).toEqual({
      release: "rel_1",
      file: "dist/circuit.json",
      view: "pcb",
    })

    expect(
      readPackagePreviewSelection("?package_release_id=&preview_file=#bom"),
    ).toEqual({
      release: undefined,
      file: undefined,
      view: "bom",
    })
  })
})

describe("package-file-routes", () => {
  test("preserves bom and simulation preview views and normalizes Windows separators", () => {
    expect(
      getPackagePreviewUrl({
        author: "seveibar",
        packageName: "my-board",
        selection: { view: "bom" },
      }),
    ).toBe("/seveibar/my-board#bom")

    expect(
      getPackagePreviewUrl({
        author: "seveibar",
        packageName: "my-board",
        selection: { view: "simulation" },
      }),
    ).toBe("/seveibar/my-board#simulation")

    expect(
      getPackageFileUrl({
        author: "seveibar",
        packageName: "my-board",
        filePath: "src\\components\\Board.tsx",
      }),
    ).toBe("/seveibar/my-board/blob/src/components/Board.tsx")
  })
})

describe("getPackageUsage", () => {
  test("avoids double @tsci/ prefixes and trims leading slashes in packageName", () => {
    const prefixed = getPackageUsage({
      packageName: "@tsci/author.timer",
      component: { name: "Component", isDefault: true },
      values: {},
    })
    expect(prefixed).toContain('import Component from "@tsci/author.timer"')

    const slashed = getPackageUsage({
      packageName: " /author/timer/ ",
      component: { name: "Component", isDefault: true },
      values: {},
    })
    expect(slashed).toContain('import Component from "@tsci/author.timer"')
  })
})
