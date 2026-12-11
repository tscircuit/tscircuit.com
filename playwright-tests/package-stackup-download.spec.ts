import { expect, type Page, test } from "@playwright/test"
import { readFile } from "node:fs/promises"
import type { CircuitJson } from "circuit-json"
import { gzipSync, strToU8 } from "fflate"
import JSZip from "jszip"
import {
  sixLayerStackup,
  twoLayerStackup,
} from "../bun-tests/fixtures/pcb-stackup"

async function openPackage(page: Page, circuitJson = sixLayerStackup) {
  const previewResponse = page.waitForResponse(
    "**/package_releases/get_preview_circuit_json?*",
  )
  await page.route("**/package_releases/get_preview_circuit_json?*", (route) =>
    route.fulfill({
      json: {
        preview_circuit_json_response: {
          circuit_json_found: true,
          circuit_json: circuitJson,
        },
      },
    }),
  )
  await page.goto("http://127.0.0.1:5177/testuser/my-test-board#files")
  await previewResponse
}

async function openImagesMenu(page: Page) {
  await page.getByRole("button", { name: "Download", exact: true }).click()
  await page.getByRole("menuitem", { name: "Images", exact: true }).hover()
}

async function downloadStackup(page: Page, format: "PNG" | "SVG") {
  await openImagesMenu(page)
  const downloadPromise = page.waitForEvent("download")
  await page
    .getByRole("menuitem", { name: `PCB Stackup ${format}`, exact: false })
    .click()
  const download = await downloadPromise
  return {
    fileName: download.suggestedFilename(),
    bytes: await readFile((await download.path())!),
  }
}

test("downloads the six-layer Stackup diagram as SVG from a package", async ({
  page,
}) => {
  await openPackage(page)
  const download = await downloadStackup(page, "SVG")
  expect(download.fileName).toBe("my-test-board-stackup.svg")
  const svg = download.bytes.toString("utf8")
  expect(svg).toContain('data-stackup-inferred="false"')
  expect(svg.match(/data-stackup-layer-index=/g)).toHaveLength(13)
  expect(svg.match(/data-via-kind=/g)).toHaveLength(3)
})

test("downloads the Stackup diagram as a rasterized PNG", async ({ page }) => {
  await openPackage(page)
  const download = await downloadStackup(page, "PNG")
  expect(download.fileName).toBe("my-test-board-stackup.png")
  expect(download.bytes.subarray(0, 8)).toEqual(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  )
  expect(download.bytes.readUInt32BE(16)).toBe(1600)
  expect(download.bytes.readUInt32BE(20)).toBeGreaterThan(1000)
})

test("downloads a ZIP of Stackup images for multiple boards", async ({
  page,
}) => {
  await openPackage(page, [...sixLayerStackup, ...twoLayerStackup])
  const download = await downloadStackup(page, "PNG")
  expect(download.fileName).toBe("my-test-board-stackups-png.zip")
  const zip = await JSZip.loadAsync(download.bytes)
  expect(Object.keys(zip.files).sort()).toEqual([
    "my-test-board-controller-stackup.png",
    "my-test-board-sensor-stackup.png",
  ])
  for (const image of Object.values(zip.files)) {
    const png = await image.async("nodebuffer")
    expect(png.readUInt32BE(16)).toBe(1600)
    expect(png.readUInt32BE(20)).toBeGreaterThan(0)
  }
})

test("disables Stackup downloads when no physical stackup is available", async ({
  page,
}) => {
  await openPackage(
    page,
    sixLayerStackup.filter((element) => element.type !== "pcb_stackup"),
  )
  await openImagesMenu(page)
  for (const format of ["PNG", "SVG"]) {
    await expect(
      page.getByRole("menuitem", { name: `PCB Stackup ${format}` }),
    ).toBeDisabled()
  }
})

test("downloads the current Circuit JSON editor's Stackup", async ({
  page,
}) => {
  const circuitJson: CircuitJson = twoLayerStackup
  const fsMap = {
    "index.circuit.json": JSON.stringify(circuitJson),
    "tscircuit.config.json": JSON.stringify({
      mainEntrypoint: "index.circuit.json",
    }),
  }
  const encoded = Buffer.from(
    gzipSync(strToU8(JSON.stringify(fsMap))),
  ).toString("base64")
  await page.goto(
    `http://127.0.0.1:5177/editor?snippet_type=package#data:application/gzip;base64,${encoded}`,
  )
  const download = await downloadStackup(page, "SVG")
  const svg = download.bytes.toString("utf8")
  expect(svg).toContain('data-pcb-board-id="sensor"')
  expect(svg.match(/data-stackup-layer-index=/g)).toHaveLength(3)
  expect(svg).not.toContain("data-via-kind=")
})
