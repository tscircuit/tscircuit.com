import { expect, test } from "bun:test"
import JSZip from "jszip"
import { createStackupImageDownload } from "@/lib/download-fns/download-stackup-images"
import {
  sixLayerStackup,
  twoLayerStackup,
} from "../playwright-tests/fixtures/pcb-stackup"

test("a stackup download uses the physical board construction", async () => {
  const result = await createStackupImageDownload({
    circuitJson: sixLayerStackup,
    fileName: "controller",
    format: "svg",
  })
  expect(result.fileName).toBe("controller-stackup.svg")
  expect(result.blob.type).toBe("image/svg+xml")
  const svg = await result.blob.text()
  expect(svg).toContain('data-pcb-board-id="controller"')
  expect(svg.match(/data-stackup-layer-index=/g)).toHaveLength(13)
  expect(svg).not.toMatch(/NaN|Infinity/)
})

test("multiple board downloads contain a separate stackup for each board", async () => {
  const result = await createStackupImageDownload({
    circuitJson: [...sixLayerStackup, ...twoLayerStackup],
    fileName: "device",
    format: "svg",
  })
  expect(result.fileName).toBe("device-stackups-svg.zip")
  const zip = await JSZip.loadAsync(await result.blob.arrayBuffer())
  expect(Object.keys(zip.files).sort()).toEqual([
    "device-stackup-controller.svg",
    "device-stackup-sensor.svg",
  ])
  const sensor = await zip.file("device-stackup-sensor.svg")!.async("string")
  expect(sensor).toContain('data-pcb-board-id="sensor"')
  expect(sensor.match(/data-stackup-layer-index=/g)).toHaveLength(3)
})

test("missing physical construction fails instead of inferring a stackup", async () => {
  await expect(
    createStackupImageDownload({
      circuitJson: sixLayerStackup.filter(
        (element) => element.type === "pcb_board",
      ),
      fileName: "device",
      format: "svg",
    }),
  ).rejects.toThrow("No physical PCB stackup")
})
