import { describe, expect, test } from "bun:test"
import { getPackagePcbRenderer } from "./get-package-pcb-renderer"
import {
  getPackageFileLookupParams,
  normalizeAssetPath,
} from "./package-model-assets"
import {
  getPowerReferencePackageUrl,
  getPowerReferenceUrl,
} from "./power-designer/get-power-reference-url"
import { getReferenceDesignUrl } from "./reference-design-selection"

describe("package-model-assets", () => {
  test("normalizes repeated prefixes/backslashes, ignores blank URLs, trims external URLs, and avoids dist/dist duplication", () => {
    expect(normalizeAssetPath("  ././models\\chip.glb  ")).toBe(
      "models/chip.glb",
    )
    expect(
      getPackageFileLookupParams({
        assetUrl: "   ",
        releaseId: "rel_1",
      }),
    ).toBeNull()
    expect(
      getPackageFileLookupParams({
        assetUrl: "  https://cdn.example/chip.glb  ",
        releaseId: "rel_1",
      }),
    ).toBeNull()
    expect(
      getPackageFileLookupParams({
        assetUrl: "node_modules/@tsci/bob.chip/dist/model.glb",
      }),
    ).toEqual({
      package_name_with_version: "bob/chip@latest",
      file_path: "dist/model.glb",
    })
  })
})

describe("getPackagePcbRenderer", () => {
  test("does not throw when a pcb_trace has missing or non-array route", () => {
    expect(
      getPackagePcbRenderer([
        {
          type: "pcb_trace",
          pcb_trace_id: "t1",
          route: undefined,
        } as any,
      ]),
    ).toBe("webgpu")
  })
})

describe("power-reference-url", () => {
  test("parses query strings from full pathnames and normalizes slashed reference names", () => {
    expect(
      getPowerReferenceUrl({
        name: "seveibar/buck",
        search: "/power-design?design=old&vin=12",
      }),
    ).toBe("/power-design?design=seveibar%2Fbuck&vin=12")

    expect(
      getPowerReferencePackageUrl({
        reference: {
          name: " /seveibar/buck/ ",
          package_release_id: "rel_1",
        } as any,
        selection: { view: "pcb" },
      }),
    ).toBe(
      "https://tscircuit.com/seveibar/buck/customize?package_release_id=rel_1#pcb",
    )
  })
})

describe("getReferenceDesignUrl", () => {
  test("strips leading/trailing/empty segments and normalizes Windows separators", () => {
    expect(
      getReferenceDesignUrl({
        chipName: "LM2596",
        name: "/designs//5v-buck\\rev1/",
      }),
    ).toBe("/datasheets/LM2596/reference-designs/designs/5v-buck/rev1")
  })
})
