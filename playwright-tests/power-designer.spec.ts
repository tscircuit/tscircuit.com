import { gzipSync, gunzipSync } from "node:zlib"
import { expect, test } from "./fixtures/power-designer-test"
import { powerDesigns } from "../scripts/lib/power-reference-designs"

test.use({
  launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {},
})
const baseUrl = process.env.POWER_DESIGNER_BASE_URL ?? "http://127.0.0.1:5177"

test("requirements entry: matching, no-match, invalid input and inclusive boundaries", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/power-designer`)
  await expect(
    page.getByRole("heading", { name: "Power Designer" }),
  ).toBeVisible()
  await expect(page.getByRole("combobox", { name: "Preset" })).toHaveCount(0)
  await page.getByRole("button", { name: "Find circuits" }).click()
  await expect(
    page.getByRole("heading", { name: "2 matching designs", exact: true }),
  ).toBeVisible()
  await page.getByLabel("Output voltage (V)", { exact: true }).fill("12")
  await page.getByRole("button", { name: "Find circuits" }).click()
  await expect(
    page.getByText("No reference circuit matches all four requirements."),
  ).toBeVisible()
  await page.getByLabel("Input minimum (V)").fill("20")
  await page.getByRole("button", { name: "Find circuits" }).click()
  await expect(page.getByRole("alert")).toContainText(
    "minimum must be less than or equal",
  )
  await page.getByLabel("Input minimum (V)").fill("")
  await page.getByRole("button", { name: "Find circuits" }).click()
  await expect(page.getByRole("alert")).toContainText("positive number")
  for (const design of powerDesigns) {
    await page
      .getByLabel("Input minimum (V)")
      .fill(String(design.inputMinVolts))
    await page
      .getByLabel("Input maximum (V)")
      .fill(String(design.inputMaxVolts))
    await page
      .getByLabel("Output voltage (V)", { exact: true })
      .fill(String(design.outputVolts))
    await page.getByLabel("Maximum load (A)").fill(String(design.maxLoadAmps))
    await page.getByRole("button", { name: "Find circuits" }).click()
    const results = page.getByRole("region", { name: /matching design/ })
    await expect(
      results.locator(`a[data-reference-id="${design.id}"]`),
    ).toHaveAttribute("aria-current", "true")
  }
})

for (const design of powerDesigns) {
  test(`${design.chip}: opens from the catalog, renders and hands off exact TSX`, async ({
    page,
    context,
    request,
  }) => {
    test.setTimeout(60000)
    const pageErrors: string[] = []
    page.on("pageerror", (error) => pageErrors.push(error.message))
    const packageRequests: string[] = []
    page.on("request", (request) => {
      if (
        /^\/(?:api\/)?(?:packages|package_releases|package_files)\//.test(
          new URL(request.url()).pathname,
        )
      )
        packageRequests.push(request.url())
    })
    await page.goto(`${baseUrl}/power-designer`)
    await page.locator(`a[data-reference-id="${design.id}"]`).click()
    await expect(page).toHaveURL(
      `${baseUrl}/power-designer?design=${design.id}`,
    )
    const preview = page.locator("#design-preview")
    await expect(
      preview.getByRole("button", { name: "Search schematic" }),
    ).toBeVisible({ timeout: 30000 })
    expect(pageErrors).toEqual([])
    await expect(
      preview.locator("svg").filter({ hasText: design.chip }),
    ).toBeVisible()
    await expect(
      preview.getByRole("link", { name: "Download datasheet", exact: true }),
    ).toHaveAttribute("href", design.datasheetUrl)
    await expect(
      preview.getByRole("button", { name: "Simulation", exact: true }),
    ).toHaveCount(["tps62160-3v3", "tps7a2028-2v8"].includes(design.id) ? 1 : 0)
    await expect(preview.getByRole("tab")).toHaveCount(0)
    await expect(
      preview.getByRole("link", { name: "Download SVG", exact: true }),
    ).toHaveCount(0)
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await preview.getByRole("button", { name: "Copy TSX" }).click()
    await expect(
      preview.getByRole("status", { name: "Copy TSX status", exact: true }),
    ).toHaveText("TSX copied")
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    const reference = (
      await (await request.get(`${baseUrl}/power-designer/catalog.json`)).json()
    ).packages.find((pkg: { id: string }) => pkg.id === design.id)
    const release = await (
      await request.get(`${baseUrl}${reference.rootUrl}/release.json`)
    ).json()
    const variant = release.manifest.variants.find(
      (variant: { values: Record<string, unknown> }) =>
        JSON.stringify(variant.values) ===
        JSON.stringify(release.manifest.defaults),
    )
    const expectedSource = await request.get(
      `${baseUrl}${reference.rootUrl}/${release.sources[variant.circuitJsonPath]}`,
    )
    expect(expectedSource.ok()).toBe(true)
    expect(copied).toBe(await expectedSource.text())
    expect(copied).toContain("export default function ConfiguredPowerSupply")
    const circuit = await (
      await request.get(`${baseUrl}/power-designer/${design.id}/circuit.json`)
    ).json()
    const components = circuit.filter(
      (element: { type: string }) => element.type === "source_component",
    )
    const schematic = preview.locator("svg").filter({ hasText: design.chip })
    for (const component of components)
      await expect(
        schematic
          .getByText(component.name, { exact: true })
          .and(schematic.locator("text:not(.sch-pin-label)")),
      ).toBeVisible()
    await preview.getByRole("button", { name: "BOM", exact: true }).click()
    const bom = preview.getByRole("table")
    await expect(bom).toBeVisible({ timeout: 30000 })
    const tableWidth = await bom.evaluate(
      (element) => element.getBoundingClientRect().width,
    )
    const previewWidth = await preview
      .locator("[data-preview-stage]")
      .evaluate((element) => element.getBoundingClientRect().width)
    // Embedded BOMs must retain the native table layout without an editor mounting its styles first.
    expect(tableWidth).toBeGreaterThan(previewWidth * 0.8)
    for (const component of components) {
      await expect(
        bom
          .getByRole("cell", {
            name: component.manufacturer_part_number,
            exact: true,
          })
          .first(),
      ).toBeVisible()
    }
    await preview.getByRole("button", { name: "PCB", exact: true }).click()
    await expect(preview.locator("canvas:visible").first()).toBeVisible({
      timeout: 30000,
    })
    await preview.getByRole("button", { name: "3D", exact: true }).click()
    await expect(preview.locator("canvas:visible").first()).toBeVisible({
      timeout: 30000,
    })
    await expect(
      preview.getByText("Loading 3D view...", { exact: true }),
    ).toHaveCount(0)
    const interactionPrompt = preview.getByRole("button", {
      name: "Click to Interact",
      exact: true,
    })
    await interactionPrompt.click()
    await expect(interactionPrompt).toHaveCount(0)
    await page.screenshot({
      path: test.info().outputPath(`${design.id}-3d.png`),
    })
    await preview
      .getByRole("button", { name: "Schematic", exact: true })
      .click()
    expect(packageRequests).toEqual([])
    await page.reload()
    await expect(
      preview.getByRole("button", { name: "Search schematic" }),
    ).toBeVisible({ timeout: 30000 })
    expect(pageErrors).toEqual([])
  })
}

test("preview failure offers recovery and invalid design stays local", async ({
  page,
}) => {
  test.setTimeout(60000)
  await page.route(
    "**/power-designer/packages/tps61023-5v/dist/preview-circuits.json.gz",
    (route) => route.fulfill({ status: 503, body: "unavailable" }),
  )
  await page.goto(`${baseUrl}/power-designer?design=tps61023-5v`)
  await expect(page.getByRole("alert")).toContainText("Unable to load")
  await page.unroute(
    "**/power-designer/packages/tps61023-5v/dist/preview-circuits.json.gz",
  )
  await page.getByRole("button", { name: "Retry", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  await page.goto(`${baseUrl}/power-designer?design=unknown`)
  await expect(page.getByRole("alert")).toContainText("not in this catalog")
})

test("editable requirements and mobile entry remain usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${baseUrl}/power-designer`)
  await expect(page.getByRole("combobox", { name: "Preset" })).toHaveCount(0)
  await page.getByLabel("Input minimum (V)").fill("3.1")
  await page.getByLabel("Input maximum (V)").fill("3.6")
  await page.getByLabel("Output voltage (V)", { exact: true }).fill("2.8")
  await page.getByLabel("Maximum load (A)").fill("0.2")
  await page.getByRole("button", { name: "Find circuits" }).click()
  await expect(
    page.getByRole("heading", { name: "1 matching design", exact: true }),
  ).toBeVisible()
  await expect(
    page.getByLabel("Output voltage (V)", { exact: true }),
  ).toHaveValue("2.8")
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
  const response = await page.request.get(`${baseUrl}/power-designer`, {
    headers: { accept: "text/html" },
  })
  expect(response.headers()["x-robots-tag"]).toContain("noindex")
})

test("workspace keeps one list and uses the standard viewers without extra descriptions", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/power-designer`)
  await page.getByLabel("Input minimum (V)").fill("3.7")
  await page.getByLabel("Input maximum (V)").fill("4.2")
  await page.getByRole("button", { name: "Find circuits" }).click()
  const results = page.getByRole("region", {
    name: "2 matching designs",
    exact: true,
  })
  await expect(results.getByRole("link")).toHaveCount(2)
  await results.locator('a[data-reference-id="tps63001-3v3"]').click()
  await expect(
    page
      .locator("#design-preview")
      .getByRole("heading", { name: "TPS63001", exact: true }),
  ).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await page.getByRole("button", { name: "Browse all 5" }).click()
  const catalog = page.getByRole("region", {
    name: "Reference circuits",
    exact: true,
  })
  await expect(catalog.getByRole("link")).toHaveCount(5)
  await catalog.locator('a[data-reference-id="tps5430-5v"]').click()
  await expect(
    page.getByRole("note", { name: "Requirements mismatch" }),
  ).toHaveCount(0)
  await expect(
    page.getByText("Outside requirements.", { exact: true }),
  ).toHaveCount(0)
  await expect(
    page.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  const interactionPrompt = page.getByText("Click to Interact", { exact: true })
  await expect(interactionPrompt).toBeVisible()
  await interactionPrompt.locator("..").click()
  await expect(interactionPrompt).toHaveCount(0)
  await page.getByLabel("Output voltage (V)", { exact: true }).fill("12")
  await expect(
    page.getByRole("note", { name: "Requirements mismatch" }),
  ).toHaveCount(0)
})

for (const [id, label] of [
  ["tps62160-3v3", "TPS62160 nominal"],
  ["tps7a2028-2v8", "TPS7A20 family model"],
]) {
  test(`${id}: opens its recorded simulation from the catalog`, async ({
    page,
  }) => {
    await page.goto(`${baseUrl}/power-designer`)
    await page.locator(`a[data-reference-id="${id}"]`).click()
    await page.getByRole("button", { name: "Simulation", exact: true }).click()
    const image = page.getByRole("img", {
      name: "Circuit Simulation",
      exact: true,
    })
    await expect(image).toBeVisible({ timeout: 30000 })
    const svg = await image.evaluate(async (element: HTMLImageElement) =>
      (await fetch(element.src)).text(),
    )
    expect(svg).toContain(label)
    expect(svg).toContain("VIN")
    expect(svg).toContain("VOUT")
    expect(svg).not.toContain("data-schematic-component-id")
  })
}

test("simulation view appears only for supplied result data", async ({
  page,
  request,
}) => {
  const { simulationPreview } = await import("./fixtures/simulation-preview")
  const root = `${baseUrl}/power-designer/packages/tps5430-5v`
  const release = await (await request.get(`${root}/release.json`)).json()
  const response = await request.get(`${root}/${release.manifest.bundlePath}`)
  const bytes = await response.body()
  const bundle = JSON.parse(
    (bytes[0] === 0x1f && bytes[1] === 0x8b
      ? gunzipSync(bytes)
      : bytes
    ).toString(),
  )
  const path = "dist/output-5/circuit.json"
  const circuit = bundle[path]
  const artifact =
    "**/power-designer/packages/tps5430-5v/dist/preview-circuits.json.gz"
  await page.route(artifact, (route) =>
    route.fulfill({
      body: gzipSync(
        JSON.stringify({
          ...bundle,
          [path]: [...circuit, simulationPreview[0]],
        }),
      ),
      contentType: "application/octet-stream",
    }),
  )
  await page.goto(`${baseUrl}/power-designer?design=tps5430-5v`)
  await expect(
    page.getByRole("button", { name: "Copy TSX", exact: true }),
  ).toBeEnabled()
  await expect(
    page.getByRole("button", { name: "Simulation", exact: true }),
  ).toHaveCount(0)
  await page.unroute(artifact)
  await page.route(artifact, (route) =>
    route.fulfill({
      body: gzipSync(
        JSON.stringify({
          ...bundle,
          [path]: [...circuit, ...simulationPreview],
        }),
      ),
      contentType: "application/octet-stream",
    }),
  )
  await page.reload()
  await page.getByRole("button", { name: "Simulation", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Simulation", exact: true }),
  ).toHaveAttribute("aria-pressed", "true")
  const image = page.getByRole("img", {
    name: "Circuit Simulation",
    exact: true,
  })
  await expect(image).toBeVisible({ timeout: 30000 })
  const renderedSvg = await image.evaluate(async (element: HTMLImageElement) =>
    (await fetch(element.src)).text(),
  )
  expect(renderedSvg).toContain("Viewer test waveform")
  expect(renderedSvg).not.toContain("data-schematic-component-id")
})
