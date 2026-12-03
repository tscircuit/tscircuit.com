import { expect, test } from "./fixtures/power-designer-test"

const baseUrl = process.env.POWER_DESIGNER_BASE_URL ?? "http://127.0.0.1:5177"
test.use({
  launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {},
})

for (const [id, output, part] of [
  ["tps62160-3v3", "1.8", "CRCW0603475KFKEA"],
  ["tps5430-5v", "3.3", "CRCW06035K90FKEA"],
  ["tps61023-5v", "3.6", "CRCW0603499KFKEA"],
])
  test(`${id}: parameter selection changes the real BOM, URL and restored configuration`, async ({
    page,
  }) => {
    test.setTimeout(60000)
    await page.goto(`${baseUrl}/power-designer?design=${id}`)
    const parameters = page.getByRole("complementary", {
      name: "Circuit parameters",
    })
    const voltage = parameters.getByRole("slider", {
      name: "Output voltage slider",
      exact: true,
    })
    await expect(voltage).toBeEnabled()
    await voltage.fill("0")
    await expect(voltage).toHaveValue("0")
    await expect(page).toHaveURL(
      new RegExp(
        `preview_file=dist%2Foutput-${output.replace(".", "-")}%2Fcircuit.json`,
      ),
    )
    await expect(
      page.getByLabel("Output voltage (V)", { exact: true }),
    ).toHaveValue(output)
    await page.getByRole("button", { name: "BOM", exact: true }).click()
    await expect(
      page
        .locator("#design-preview")
        .getByRole("row")
        .filter({ hasText: part }),
    ).toHaveCount(1)
    await page.reload()
    await expect(voltage).toHaveValue("0")
    await expect(
      page
        .locator("#design-preview")
        .getByRole("row")
        .filter({ hasText: part }),
    ).toHaveCount(1)
    await expect(
      page.getByLabel("Output voltage (V)", { exact: true }),
    ).toHaveValue(output)
    await expect(parameters.getByRole("button", { name: /Reset/ })).toHaveCount(
      0,
    )
    await expect(parameters.getByRole("combobox")).toHaveCount(0)
    await voltage.fill("1")
    await expect(voltage).toHaveValue("1")
    await page.goBack()
    await expect(voltage).toHaveValue("0")
    await expect(
      page.getByLabel("Output voltage (V)", { exact: true }),
    ).toHaveValue(output)
  })

test("simulation follows both output configurations without leaving the simulation view", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/power-designer?design=tps62160-3v3`)
  await page.getByRole("button", { name: "Simulation", exact: true }).click()
  const graph = page.getByRole("img", {
    name: "Circuit Simulation",
    exact: true,
  })
  await expect(graph).toBeVisible()
  const graphSvg = () =>
    graph.evaluate(async (image) =>
      (await fetch(image.getAttribute("src")!)).text(),
    )
  await expect
    .poll(graphSvg)
    .toContain(
      'data-simulation-experiment-id="power-designer-tps62160-3v3-nominal"',
    )
  const nominalSvg = await graphSvg()
  const voltage = page.getByRole("slider", {
    name: "Output voltage slider",
    exact: true,
  })
  await voltage.focus()
  await page.keyboard.press("Home")
  await expect(voltage).toHaveAttribute("aria-valuetext", "1.8 V")
  await expect(page).toHaveURL(/#simulation$/)
  await expect(graph).toBeVisible()
  await expect
    .poll(graphSvg)
    .toContain(
      'data-simulation-experiment-id="power-designer-tps62160-1v8-nominal"',
    )
  expect(await graphSvg()).not.toBe(nominalSvg)
  await page.reload()
  await expect(voltage).toHaveValue("0")
  await expect(graph).toBeVisible()
  await expect
    .poll(graphSvg)
    .toContain(
      'data-simulation-experiment-id="power-designer-tps62160-1v8-nominal"',
    )
  await voltage.focus()
  await page.keyboard.press("End")
  await expect(page).toHaveURL(/#simulation$/)
  await expect(graph).toBeVisible()
  await expect
    .poll(graphSvg)
    .toContain(
      'data-simulation-experiment-id="power-designer-tps62160-3v3-nominal"',
    )
})

test("requirements select an actual non-default configuration and survive reload", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/power-designer`)
  await page.getByLabel("Output voltage (V)", { exact: true }).fill("1.8")
  await page.getByRole("button", { name: "Find circuits", exact: true }).click()
  await expect(
    page.getByRole("heading", { name: "1 matching design", exact: true }),
  ).toBeVisible()
  const voltage = page
    .getByRole("complementary", { name: "Circuit parameters" })
    .getByRole("slider", { name: "Output voltage slider", exact: true })
  await expect(voltage).toHaveValue("0")
  await page.reload()
  await expect(
    page.getByRole("heading", { name: "1 matching design", exact: true }),
  ).toBeVisible()
  await expect(voltage).toHaveValue("0")
})

test("catalog failure and unavailable configuration offer useful recovery", async ({
  page,
}) => {
  await page.route("**/datasheets/list_reference_designs?**", (route) =>
    route.fulfill({ status: 503, body: "unavailable" }),
  )
  await page.goto(`${baseUrl}/power-designer`)
  await expect(page.getByRole("alert")).toContainText(
    "Unable to load reference circuits",
  )
  await expect(
    page.getByRole("heading", { name: "No matching circuit" }),
  ).toHaveCount(0)
  await page.unroute("**/datasheets/list_reference_designs?**")
  await page.getByRole("button", { name: "Retry catalog", exact: true }).click()
  await expect(page.locator("#design-preview")).toHaveAttribute(
    "aria-busy",
    "false",
  )
  await page.goto(
    `${baseUrl}/power-designer?design=tps62160-3v3&preview_file=dist/missing/circuit.json&matched=1&outputVolts=1.8`,
  )
  await expect(page.getByRole("alert")).toContainText(
    "configuration is unavailable",
  )
  await page
    .getByRole("button", { name: "Open current configuration", exact: true })
    .click()
  await expect(
    page.getByLabel("Output voltage (V)", { exact: true }),
  ).toHaveValue("3.3")
  await expect(
    page
      .getByRole("complementary", { name: "Circuit parameters" })
      .getByRole("slider", { name: "Output voltage slider", exact: true }),
  ).toHaveValue("1")
  await expect(page.locator("#design-preview")).toHaveAttribute(
    "aria-busy",
    "false",
  )
})

test("existing registry-backed reference pages still load and configure a published manifest", async ({
  page,
  request,
}) => {
  const root = `${baseUrl}/power-designer/packages/tps62160-3v3`
  const release = await (await request.get(`${root}/release.json`)).json()
  const name = "fixture/reference-power"
  const releaseId = "reference-package-regression"
  const files = [
    ...release.files,
    { file_path: "dist/index.d.ts", package_file_id: "dist/index.d.ts" },
  ]
  await page.route("**/datasheets/list_reference_designs?**", (route) =>
    route.fulfill({
      json: { reference_designs: [{ name, package_release_id: releaseId }] },
    }),
  )
  await page.route("**/packages/get?**", (route) =>
    route.fulfill({
      json: {
        package: {
          name,
          package_id: "reference-package",
          last_built_release_id: releaseId,
          latest_package_release_id: releaseId,
        },
      },
    }),
  )
  await page.route(/\/package_releases\/get(?:\?|$)/, (route) =>
    route.fulfill({
      json: {
        package_release: {
          package_release_id: releaseId,
          package_id: "reference-package",
        },
      },
    }),
  )
  await page.route("**/package_files/list?**", (route) =>
    route.fulfill({ json: { package_files: files } }),
  )
  await page.route("**/package_files/get?**", (route) => {
    const path = new URL(route.request().url()).searchParams.get(
      "package_file_id",
    )
    return route.fulfill({
      json: {
        package_file: {
          content_text:
            path === "dist/preview.json"
              ? JSON.stringify(release.manifest)
              : "export declare function PowerSupply(props: { outputVoltage: 1.8 | 3.3 }): unknown",
        },
      },
    })
  })
  await page.route("**/package_files/download?**", async (route) => {
    const path = new URL(route.request().url()).searchParams.get(
      "package_file_id",
    )
    const response = await request.get(`${root}/${path}`)
    return route.fulfill({
      body: await response.body(),
      contentType: "application/octet-stream",
    })
  })
  await page.goto(`${baseUrl}/datasheets/TPS62160/reference-designs/${name}`)
  const slider = page.getByRole("slider", {
    name: "Output voltage slider",
    exact: true,
  })
  await expect(slider).toBeEnabled()
  await slider.fill("0")
  await expect(
    page.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  await expect(page.getByTestId("package-usage-code")).toContainText(
    "outputVoltage={1.8}",
  )
  await page.reload()
  await expect(slider).toHaveValue("0")
  await expect(page.getByTestId("package-usage-code")).toContainText(
    "outputVoltage={1.8}",
  )
})

test("mobile selection reveals the selected circuit and keeps configuration controls within the screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${baseUrl}/power-designer`)
  await page.locator('a[data-reference-id="tps5430-5v"]').click()
  const heading = page.getByRole("heading", { name: "TPS5430", exact: true })
  await expect(heading).toBeFocused()
  await expect(heading).toBeInViewport()
  const parameters = page.getByRole("complementary", {
    name: "Circuit parameters",
  })
  const voltage = parameters.getByRole("slider", {
    name: "Output voltage slider",
    exact: true,
  })
  await voltage.fill("0")
  await expect(voltage).toHaveValue("0")
  const controls = await parameters.evaluate((section) =>
    Array.from(section.querySelectorAll("input,select,button")).map(
      (element) => {
        const box = element.getBoundingClientRect()
        return { left: box.left, right: box.right }
      },
    ),
  )
  expect(
    controls.every((control) => control.left >= 0 && control.right <= 390),
  ).toBe(true)
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true)
})

test("changing views preserves unapplied requirements and fixed parts do not expose fake output controls", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/power-designer?design=tps62160-3v3`)
  await expect(page.locator("#design-preview")).toHaveAttribute(
    "aria-busy",
    "false",
  )
  await page.getByLabel("Output voltage (V)", { exact: true }).fill("2.5")
  await page.getByRole("button", { name: "BOM", exact: true }).click()
  await expect(
    page.getByLabel("Output voltage (V)", { exact: true }),
  ).toHaveValue("2.5")
  for (const id of ["tps63001-3v3", "tps7a2028-2v8"]) {
    await page.locator(`a[data-reference-id="${id}"]`).click()
    await expect(page.locator("#design-preview")).toHaveAttribute(
      "aria-busy",
      "false",
    )
    await expect(
      page.getByRole("complementary", { name: "Circuit parameters" }),
    ).toHaveCount(0)
    await expect(
      page.locator("#design-preview").getByRole("combobox"),
    ).toHaveCount(0)
    await expect(
      page
        .locator("#design-preview")
        .getByText("Output voltage", { exact: true }),
    ).toHaveCount(0)
    const rowGap = await page.locator("#design-preview").evaluate((section) => {
      const header = section.firstElementChild!.getBoundingClientRect()
      const toolbar = section
        .querySelector('[aria-label="Circuit view"]')!
        .getBoundingClientRect()
      return toolbar.y - header.bottom
    })
    expect(rowGap).toBeLessThan(20)
  }
})

test("mobile view controls keep their height across simulated configurations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${baseUrl}/power-designer?design=tps62160-3v3`)
  await expect(page.locator("#design-preview")).toHaveAttribute(
    "aria-busy",
    "false",
  )
  await page.evaluate(() => document.fonts.ready)
  const viewerOffset = async () => {
    const preview = await page.locator("#design-preview").boundingBox()
    const search = await page
      .getByRole("button", { name: "Search schematic" })
      .boundingBox()
    return search!.y - preview!.y
  }
  const initial = await viewerOffset()
  const voltage = page
    .getByRole("complementary", { name: "Circuit parameters" })
    .getByRole("slider", { name: "Output voltage slider", exact: true })
  await voltage.fill("0")
  await expect(
    page.getByRole("button", { name: "Simulation", exact: true }),
  ).toBeVisible()
  expect(await viewerOffset()).toBe(initial)
  await voltage.fill("1")
  await expect(
    page.getByRole("button", { name: "Simulation", exact: true }),
  ).toBeVisible()
  expect(await viewerOffset()).toBe(initial)
})

for (const width of [1440, 390]) {
  test(`Product navigation opens Power Designer at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(`${baseUrl}/professional-support`)
    if (width < 768)
      await page.getByRole("button", { name: "Open menu", exact: true }).click()
    const nav = page.getByRole("navigation", { name: "Primary navigation" })
    const product = nav
      .locator("details")
      .filter({ hasText: "Online Playground" })
    if (width < 768) await product.locator("summary").click()
    else await product.locator("summary").hover()
    const link = product.getByRole("link", {
      name: "Power Designer",
      exact: true,
    })
    await expect(link).toHaveAttribute("href", "/power-designer")
    await expect(link.locator("svg.lucide-circuit-board")).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(`${baseUrl}/power-designer`)
    await expect(
      page.getByRole("heading", { name: "Power Designer", exact: true }),
    ).toBeVisible()
    await expect(page.locator("#design-preview")).toHaveAttribute(
      "aria-busy",
      "false",
    )
    if (width < 768)
      await expect(
        page.getByRole("button", { name: "Open menu", exact: true }),
      ).toBeVisible()
  })
}

test("Open reference opens a registered package in a new tab with its real release and selected configuration", async ({
  page,
  request,
  context,
}) => {
  await context.route(
    "https://tscircuit.com/shibosoftwaredev/power-reference-tps62160?**",
    (route) =>
      route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>Registry navigation fixture</title>",
      }),
  )
  await page.goto(`${baseUrl}/power-designer?design=tps62160-3v3`)
  await page
    .getByRole("slider", { name: "Output voltage slider", exact: true })
    .fill("0")
  await page.getByRole("button", { name: "PCB", exact: true }).click()
  const link = page.getByRole("link", { name: "Open reference", exact: true })
  const target = (await link.getAttribute("href"))!
  const url = new URL(target)
  expect(url.origin + url.pathname).toBe(
    "https://tscircuit.com/shibosoftwaredev/power-reference-tps62160",
  )
  expect(url.searchParams.get("package_release_id")).toMatch(/^[a-f0-9-]{36}$/)
  expect(url.searchParams.get("preview_file")).toBe(
    "dist/output-1-8/circuit.json",
  )
  expect(url.hash).toBe("#pcb")
  await expect(
    page.getByRole("link", { name: "Download TSX", exact: true }),
  ).toHaveCount(0)
  await expect(link).toHaveAttribute("target", "_blank")
  await expect(link).toHaveAttribute("rel", "noopener noreferrer")
  const parentUrl = page.url()
  const pending = page.waitForEvent("popup")
  await link.click()
  const popup = await pending
  await expect(popup).toHaveURL(target)
  await expect(page).toHaveURL(parentUrl)
  await popup.close()
})
