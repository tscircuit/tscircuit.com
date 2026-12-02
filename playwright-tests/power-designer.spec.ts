import { expect, test } from "@playwright/test"
import { powerDesigns } from "../src/lib/power-designer/catalog"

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
  await page.getByRole("button", { name: "Find circuits" }).click()
  await expect(
    page.getByRole("heading", { name: "1 matching design", exact: true }),
  ).toBeVisible()
  await page.getByRole("tab", { name: "Details", exact: true }).click()
  await expect(
    page.getByRole("table", { name: "Requirement comparison" }),
  ).toContainText("10–14")
  await page.getByLabel("Output voltage (V)", { exact: true }).fill("12")
  await expect(
    page.getByRole("table", { name: "Requirement comparison" }),
  ).toHaveCount(0)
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
      results.locator(`a[href="/power-designer?design=${design.id}"]`),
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
    const packageRequests: string[] = []
    page.on("request", (request) => {
      if (/\/(?:packages|package_releases|package_files)\//.test(request.url()))
        packageRequests.push(request.url())
    })
    await page.goto(`${baseUrl}/power-designer`)
    await page.locator(`a[href="/power-designer?design=${design.id}"]`).click()
    await expect(page).toHaveURL(
      `${baseUrl}/power-designer?design=${design.id}`,
    )
    const preview = page.locator("#design-preview")
    await expect(
      preview.getByRole("button", { name: "Search schematic" }),
    ).toBeVisible({ timeout: 30000 })
    await expect(
      preview.locator("svg").filter({ hasText: design.chip }),
    ).toBeVisible()
    await expect(
      preview.getByRole("link", { name: /Official design source/ }),
    ).toHaveAttribute("href", design.sourceUrl)
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await preview.getByRole("button", { name: "Copy TSX" }).click()
    await expect(preview.getByRole("status")).toHaveText("TSX copied")
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    const expectedSource = await request.get(
      `${baseUrl}/power-designer/${design.id}/index.tsx`,
    )
    expect(expectedSource.ok()).toBe(true)
    expect(copied).toBe(await expectedSource.text())
    expect(copied).toContain("export default function PowerSupply")
    const downloadPromise = page.waitForEvent("download")
    await preview
      .getByRole("link", { name: "Download TSX", exact: true })
      .click()
    const download = await downloadPromise
    // Static hosts may supply Content-Disposition: attachment; filename=index.tsx.
    expect([`${design.id}.tsx`, "index.tsx"]).toContain(
      download.suggestedFilename(),
    )
    const downloadedPath = await download.path()
    expect(
      await (await import("node:fs/promises")).readFile(
        downloadedPath!,
        "utf8",
      ),
    ).toBe(copied)
    await preview.getByRole("tab", { name: "Source", exact: true }).click()
    await expect(preview.locator("pre code")).toHaveText(copied)
    await preview.getByRole("tab", { name: "Details", exact: true }).click()
    await expect(
      preview.getByText("Operating conditions", { exact: true }),
    ).toBeVisible()
    await expect(preview.getByText(design.scopeNote)).toBeVisible()
    expect(packageRequests).toEqual([])
    await page.reload()
    await expect(
      preview.getByRole("button", { name: "Search schematic" }),
    ).toBeVisible({ timeout: 30000 })
  })
}

test("preview failure offers recovery and invalid design stays local", async ({
  page,
}) => {
  await page.route("**/power-designer/tps61023-5v/circuit.json", (route) =>
    route.fulfill({ status: 503, body: "unavailable" }),
  )
  await page.goto(`${baseUrl}/power-designer?design=tps61023-5v`)
  await expect(page.getByRole("alert")).toContainText("Unable to load")
  await page.unroute("**/power-designer/tps61023-5v/circuit.json")
  await page.getByRole("button", { name: "Retry preview" }).click()
  await expect(
    page.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  await page.goto(`${baseUrl}/power-designer?design=unknown`)
  await expect(page.getByRole("alert")).toContainText("not in this catalog")
})

test("example selection and mobile entry remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${baseUrl}/power-designer`)
  await page
    .getByRole("combobox", { name: "Preset", exact: true })
    .selectOption("3v3-2v8")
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

test("workspace keeps one list, explains excluded designs and expands the schematic", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/power-designer`)
  await page
    .getByRole("combobox", { name: "Preset", exact: true })
    .selectOption("battery-3v3")
  const results = page.getByRole("region", {
    name: "2 matching designs",
    exact: true,
  })
  await expect(results.getByRole("link")).toHaveCount(2)
  await results.locator('a[href="/power-designer?design=tps63001-3v3"]').click()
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
  await catalog.locator('a[href="/power-designer?design=tps5430-5v"]').click()
  await expect(
    page.getByRole("note", { name: "Requirements mismatch" }),
  ).toContainText("fixed nominal 5 V output")
  await expect(
    page.getByRole("table", { name: "Requirement comparison" }),
  ).toHaveCount(0)
  await page.getByRole("button", { name: "Fit schematic" }).click()
  await expect(
    page.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Expand schematic" }).click()
  const dialog = page.getByRole("dialog", { name: "TPS5430 schematic" })
  await expect(
    dialog.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(
    page.getByRole("button", { name: "Expand schematic" }),
  ).toBeFocused()
  await page.getByLabel("Output voltage (V)", { exact: true }).fill("12")
  await expect(
    page.getByRole("note", { name: "Requirements mismatch" }),
  ).toHaveCount(0)
})
