import { expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import JSZip from "jszip"
import { createStackupImageDownload } from "@/lib/download-fns/download-stackup-images"
import { sixLayerStackup, twoLayerStackup } from "./fixtures/pcb-stackup"

test("exports the physical six-layer construction and via spans as SVG", async () => {
  const originalCircuitJson = structuredClone(sixLayerStackup)
  const download = await createStackupImageDownload({
    circuitJson: sixLayerStackup,
    fileName: "motor-controller",
    format: "svg",
  })
  expect(download.fileName).toBe("motor-controller-stackup.svg")
  expect(download.blob.type).toBe("image/svg+xml")
  const svg = await download.blob.text()
  expect(svg).toContain('width="1600"')
  expect(svg).toContain('data-pcb-board-id="controller"')
  expect(svg).toContain('data-stackup-inferred="false"')
  expect(svg.match(/data-stackup-layer-index=/g)).toHaveLength(13)
  expect(svg.match(/data-via-kind=/g)).toHaveLength(3)
  expect(svg).toContain('data-thickness-mm="0.405"')
  expect(svg).toContain("FR-4")
  expect(sixLayerStackup).toEqual(originalCircuitJson)
})

test("exports each board with a physical stackup in a separate ZIP entry", async () => {
  const download = await createStackupImageDownload({
    circuitJson: [
      ...sixLayerStackup,
      ...twoLayerStackup,
      {
        type: "pcb_board",
        pcb_board_id: "without-stackup",
        center: { x: 0, y: 0 },
        width: 10,
        height: 10,
        num_layers: 6,
        thickness: 1.6,
        material: "fr4",
      },
    ],
    fileName: "assembly",
    format: "svg",
  })
  expect(download.fileName).toBe("assembly-stackups-svg.zip")
  expect(download.blob.type).toBe("application/zip")
  const zip = await JSZip.loadAsync(await download.blob.arrayBuffer())
  expect(Object.keys(zip.files).sort()).toEqual([
    "assembly-controller-stackup.svg",
    "assembly-sensor-stackup.svg",
  ])
  const controllerSvg = await zip
    .file("assembly-controller-stackup.svg")!
    .async("string")
  const sensorSvg = await zip
    .file("assembly-sensor-stackup.svg")!
    .async("string")
  expect(controllerSvg.match(/data-stackup-layer-index=/g)).toHaveLength(13)
  expect(controllerSvg.match(/data-via-kind=/g)).toHaveLength(3)
  expect(sensorSvg).toContain('data-pcb-board-id="sensor"')
  expect(sensorSvg.match(/data-stackup-layer-index=/g)).toHaveLength(3)
  expect(sensorSvg).not.toContain("data-via-kind=")
})

test("does not invent a physical stackup from a board's layer count", async () => {
  await expect(
    createStackupImageDownload({
      circuitJson: sixLayerStackup.filter(
        (element) => element.type !== "pcb_stackup",
      ),
      fileName: "board",
      format: "svg",
    }),
  ).rejects.toThrow("No physical PCB stackups")
})

test("requires a board for the physical stackup", async () => {
  await expect(
    createStackupImageDownload({
      circuitJson: sixLayerStackup.filter(
        (element) => element.type === "pcb_stackup",
      ),
      fileName: "board",
      format: "svg",
    }),
  ).rejects.toThrow("No physical PCB stackups")
})

test("keeps both images when sanitized board filenames collide", async () => {
  const circuitJson: CircuitJson = ["a/b", "a?b"].flatMap((pcb_board_id) =>
    twoLayerStackup.map((element) => ({ ...element, pcb_board_id })),
  )
  const download = await createStackupImageDownload({
    circuitJson,
    fileName: "my assembly",
    format: "svg",
  })
  expect(download.fileName).toBe("my-assembly-stackups-svg.zip")
  const zip = await JSZip.loadAsync(await download.blob.arrayBuffer())
  expect(Object.keys(zip.files).sort()).toEqual([
    "my-assembly-a-b-stackup-2.svg",
    "my-assembly-a-b-stackup.svg",
  ])
  expect(
    await zip.file("my-assembly-a-b-stackup.svg")!.async("string"),
  ).toContain('data-pcb-board-id="a/b"')
  expect(
    await zip.file("my-assembly-a-b-stackup-2.svg")!.async("string"),
  ).toContain('data-pcb-board-id="a?b"')
})
