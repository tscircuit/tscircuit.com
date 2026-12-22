import { expect, test } from "bun:test"
import { getPackagePreviewImageUrl } from "@/lib/utils/getPackagePreviewImageUrl"

const pkg = {
  latest_cad_preview_image_url: "3d.png",
  latest_pcb_preview_image_url: "pcb.svg",
  latest_sch_preview_image_url: "schematic.svg",
}

test("package cards prefer 3D and fall back to the PCB for missing previews", () => {
  const no3d = { ...pkg, latest_cad_preview_image_url: null }
  expect(getPackagePreviewImageUrl(pkg)).toBe("3d.png")
  expect(getPackagePreviewImageUrl(no3d)).toBe("pcb.svg")
  expect(getPackagePreviewImageUrl(no3d, "3d")).toBe("pcb.svg")
  expect(getPackagePreviewImageUrl(no3d, "files")).toBe("pcb.svg")
  expect(getPackagePreviewImageUrl({})).toBeUndefined()
})

test("a failed 3D image falls back once and a new release can load", () => {
  const failed = ["3d.png"]
  expect(getPackagePreviewImageUrl(pkg, "3d", failed)).toBe("pcb.svg")
  failed.push("pcb.svg")
  expect(getPackagePreviewImageUrl(pkg, "3d", failed)).toBeUndefined()
  const next = { ...pkg, latest_cad_preview_image_url: "next/3d.png" }
  expect(getPackagePreviewImageUrl(next, "3d", failed)).toBe("next/3d.png")
})

test("explicit PCB and schematic views keep their selected previews", () => {
  expect(getPackagePreviewImageUrl(pkg, "pcb")).toBe("pcb.svg")
  expect(getPackagePreviewImageUrl(pkg, "schematic")).toBe("schematic.svg")
  expect(getPackagePreviewImageUrl(pkg, "pcb", ["pcb.svg"])).toBeUndefined()
})
