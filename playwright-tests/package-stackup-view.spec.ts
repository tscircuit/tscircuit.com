import { expect, test, type Page } from "@playwright/test"
import type { CircuitJson } from "circuit-json"
import { gzipSync, strToU8 } from "fflate"
import { readFile } from "node:fs/promises"
import JSZip from "jszip"
import { sixLayerStackup, twoLayerStackup } from "./fixtures/pcb-stackup"

test("the editor opens a configured Circuit JSON entrypoint in RunFrame's Stackup tab", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  const fsMap = {
    "index.circuit.json": JSON.stringify(sixLayerStackup),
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
  await page.getByRole("button", { name: "More views" }).click()
  await page.getByRole("menuitem", { name: "Stackup", exact: true }).click()
  await expect(
    page.getByRole("region", { name: "PCB stackup viewport" }),
  ).toBeVisible()
  await expect(page.locator("[data-stackup-layer-index]")).toHaveCount(13)
})

const mockStackup = async (page: Page, circuitJson: CircuitJson) => {
  await page.route(
    "**/package_releases/get_preview_circuit_json?*",
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 250))
      await route.fulfill({
        json: {
          preview_circuit_json_response: {
            circuit_json_found: true,
            circuit_json: circuitJson,
          },
        },
      })
    },
  )
}

for (const mobile of [false, true]) {
  test(`Stackup renders physical layers and remains available after navigation (${mobile ? "mobile" : "desktop"})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: mobile ? 390 : 1440, height: 1000 })
    await mockStackup(page, sixLayerStackup)
    await page.goto("http://127.0.0.1:5177/testuser/my-test-board#stackup")
    const viewport = page.getByRole("region", { name: "PCB stackup viewport" })
    await expect(viewport).toBeVisible({ timeout: 20_000 })
    await expect(page).toHaveURL(/#stackup$/)
    await expect(viewport.locator("[data-stackup-layer-index]")).toHaveCount(13)
    await expect(viewport.locator("[data-pcb-via-ids]")).toHaveCount(3)
    const drawing = await viewport.locator("svg").elementHandle()

    if (mobile) {
      await page.getByRole("button", { name: "Stackup", exact: true }).click()
      await page.getByRole("menuitem", { name: "Files", exact: true }).click()
      await expect(viewport).toBeHidden()
      await page.getByRole("button", { name: "Files", exact: true }).click()
      await page.getByRole("menuitem", { name: "Stackup", exact: true }).click()
    } else {
      await page.getByRole("button", { name: "Files", exact: true }).click()
      await expect(viewport).toBeHidden()
      await page.getByRole("button", { name: "Stackup", exact: true }).click()
    }

    await expect(viewport).toBeVisible()
    expect(await drawing!.evaluate((svg) => svg.isConnected)).toBe(true)
    await expect(
      page.getByRole("tab", { name: "Stackup", exact: true }),
    ).toHaveCount(0)
  })
}

for (const format of ["svg", "png"] as const) {
  test(`downloads a ZIP of ${format.toUpperCase()} stackups for multiple boards`, async ({
    page,
  }, testInfo) => {
    await mockStackup(page, [...sixLayerStackup, ...twoLayerStackup])
    await page.goto("http://127.0.0.1:5177/testuser/my-test-board#stackup")
    await expect(
      page.getByRole("region", { name: "PCB stackup viewport" }),
    ).toBeVisible({ timeout: 20_000 })
    await page.getByRole("button", { name: "Download", exact: true }).click()
    await page.getByRole("menuitem", { name: "Images", exact: true }).hover()
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page
        .getByRole("menuitem", {
          name: new RegExp(`^Stackup ${format.toUpperCase()}\\b`),
        })
        .click(),
    ])
    expect(download.suggestedFilename()).toBe(
      `my-test-board-stackups-${format}.zip`,
    )
    const output = testInfo.outputPath(download.suggestedFilename())
    await download.saveAs(output)
    const zip = await JSZip.loadAsync(await readFile(output))
    expect(Object.keys(zip.files).sort()).toEqual([
      `my-test-board-stackup-controller.${format}`,
      `my-test-board-stackup-sensor.${format}`,
    ])
    for (const [board, layers] of [
      ["controller", 13],
      ["sensor", 3],
    ] as const) {
      const bytes = await zip
        .file(`my-test-board-stackup-${board}.${format}`)!
        .async("nodebuffer")
      if (format === "svg") {
        expect(bytes.toString()).toContain(`data-pcb-board-id="${board}"`)
        expect(
          bytes.toString().match(/data-stackup-layer-index=/g),
        ).toHaveLength(layers)
      } else {
        expect([...bytes.subarray(0, 8)]).toEqual([
          137, 80, 78, 71, 13, 10, 26, 10,
        ])
        expect(bytes.length).toBeGreaterThan(1000)
      }
    }
  })
}

test("Stackup is absent without physical construction and #stackup falls back to Files", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mockStackup(
    page,
    sixLayerStackup.filter((element) => element.type === "pcb_board"),
  )
  await page.goto("http://127.0.0.1:5177/testuser/my-test-board#stackup")
  await expect(page).toHaveURL(/#files$/)
  await expect(
    page.getByRole("button", { name: "Stackup", exact: true }),
  ).toHaveCount(0)
  await expect(
    page.getByRole("region", { name: "PCB stackup viewport" }),
  ).toHaveCount(0)
  await page.getByRole("button", { name: "Download", exact: true }).click()
  await page.getByRole("menuitem", { name: "Images", exact: true }).hover()
  await expect(
    page.getByRole("menuitem", { name: /^Stackup SVG\b/ }),
  ).toBeDisabled()
  await expect(
    page.getByRole("menuitem", { name: /^Stackup PNG\b/ }),
  ).toBeDisabled()
})

test("the preview file selector updates the stackup without showing the previous board", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mockStackup(page, sixLayerStackup)
  const outputs = ["dist/index/circuit.json", "dist/sensor/circuit.json"]
  await page.route("**/package_files/list?*", (route) =>
    route.fulfill({
      json: {
        ok: true,
        package_files: outputs.map((file_path, index) => ({
          package_file_id: `stackup-preview-${index}`,
          package_release_id: new URL(route.request().url()).searchParams.get(
            "package_release_id",
          ),
          file_path,
          created_at: "2026-01-01T00:00:00Z",
        })),
      },
    }),
  )
  await page.route("**/package_files/get?*", (route) => {
    const id = new URL(route.request().url()).searchParams.get(
      "package_file_id",
    )
    if (!id?.startsWith("stackup-preview-")) return route.continue()
    return route.fulfill({
      json: {
        package_file: {
          content_text: JSON.stringify(
            id === "stackup-preview-1" ? twoLayerStackup : sixLayerStackup,
          ),
        },
      },
    })
  })
  await page.goto("http://127.0.0.1:5177/testuser/my-test-board#stackup")
  await expect(
    page.locator('svg[data-pcb-board-id="controller"]'),
  ).toBeVisible()
  await page.getByRole("combobox", { name: "Preview file" }).click()
  await page.getByPlaceholder("Find a preview file…").fill("sensor")
  await page
    .getByRole("option", { name: "sensor/circuit.json", exact: true })
    .click()
  await expect(page.locator('svg[data-pcb-board-id="sensor"]')).toBeVisible()
  await expect(page.locator("[data-stackup-layer-index]")).toHaveCount(3)
  await expect(page.locator('svg[data-pcb-board-id="controller"]')).toHaveCount(
    0,
  )
  await expect(page).toHaveURL(/#stackup$/)
  await page.getByRole("button", { name: "Download", exact: true }).click()
  await page.getByRole("menuitem", { name: "Images", exact: true }).hover()
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name: /^Stackup SVG\b/ }).click(),
  ])
  const svg = await readFile((await download.path())!, "utf8")
  expect(svg).toContain('data-pcb-board-id="sensor"')
  expect(svg).not.toContain('data-pcb-board-id="controller"')
})

for (const menuItem of ["Stackup SVG", "Stackup PNG"]) {
  test(`downloads ${menuItem} from the physical Stackup view`, async ({
    page,
  }) => {
    await mockStackup(page, sixLayerStackup)
    await page.goto("http://127.0.0.1:5177/testuser/my-test-board#stackup")
    await expect(
      page.getByRole("region", { name: "PCB stackup viewport" }),
    ).toBeVisible({ timeout: 20_000 })
    await page.getByRole("button", { name: "Download", exact: true }).click()
    await page.getByRole("menuitem", { name: "Images", exact: true }).hover()
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page
        .getByRole("menuitem", { name: new RegExp(`^${menuItem}\\b`) })
        .click(),
    ])
    const bytes = await readFile((await download.path())!)
    if (menuItem === "Stackup SVG") {
      expect(download.suggestedFilename()).toBe("my-test-board-stackup.svg")
      expect(bytes.toString()).toContain('data-pcb-board-id="controller"')
      expect(bytes.toString().match(/data-stackup-layer-index=/g)).toHaveLength(
        13,
      )
    } else {
      expect(download.suggestedFilename()).toBe("my-test-board-stackup.png")
      expect([...bytes.subarray(0, 8)]).toEqual([
        137, 80, 78, 71, 13, 10, 26, 10,
      ])
      expect(bytes.length).toBeGreaterThan(1000)
    }
  })
}
