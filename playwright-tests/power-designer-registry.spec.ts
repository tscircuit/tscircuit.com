import { expect, test, type Locator, type Page } from "@playwright/test"
import type { CircuitWebWorker } from "@tscircuit/eval/worker"

test.skip(
  process.env.POWER_DESIGNER_LIVE_REGISTRY !== "1",
  "Explicit live registry integration suite",
)
const baseUrl = process.env.POWER_DESIGNER_BASE_URL ?? "http://127.0.0.1:5177"

test.beforeEach(async ({ context }) => {
  const proxy = process.env.POWER_DESIGNER_ASSET_PROXY_URL
  if (proxy)
    await context.route(
      /^https:\/\/(?:api\.tscircuit\.com|registry-api\.tscircuit\.com|jscdn\.tscircuit\.com|cdn\.jsdelivr\.net|data\.jsdelivr\.com|unpkg\.com|fonts\.(?:googleapis|gstatic)\.com)\//,
      async (route) => {
        // Optional Cloud test transport; its upstream requests still validate TLS.
        const request = route.request()
        const response = await context.request.fetch(
          `${proxy}?url=${encodeURIComponent(route.request().url())}`,
          {
            method: request.method(),
            headers: request.headers()["content-type"]
              ? { "content-type": request.headers()["content-type"] }
              : {},
            data: request.postDataBuffer() ?? undefined,
          },
        )
        await route.fulfill({
          status: response.status(),
          headers: response.headers(),
          body: await response.body(),
        })
      },
    )
})

test.afterEach(async ({ context }) => {
  await context.unrouteAll({ behavior: "ignoreErrors" })
})

async function getDocumentBounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect()
    return { x: left + window.scrollX, y: top + window.scrollY, width, height }
  })
}

async function expectDrawingInsideFrame(page: Page) {
  const frame = page.locator(
    '#design-preview [data-schematic-rect-id$="_inner"]',
  )
  await expect(frame).toBeVisible()
  const overflow = await frame.evaluate((frame) => {
    const boundary = frame.getBoundingClientRect()
    return Array.from(
      frame
        .closest("svg")!
        .querySelectorAll(
          '[data-circuit-json-type="schematic_component"], [data-circuit-json-type="schematic_net_label"], [data-circuit-json-type="schematic_trace"]',
        ),
    )
      .filter((element) => {
        const box = element.getBoundingClientRect()
        return (
          (box.width || box.height) &&
          (box.left < boundary.left - 0.5 ||
            box.right > boundary.right + 0.5 ||
            box.top < boundary.top - 0.5 ||
            box.bottom > boundary.bottom + 0.5)
        )
      })
      .map((element) => element.textContent)
  })
  expect(overflow).toEqual([])
}

async function expectCustomizeHandoff(page: Page) {
  const open = page.getByRole("link", { name: "Open Reference", exact: true })
  const destination = new URL((await open.getAttribute("href"))!)
  const snippet = await page.getByTestId("package-usage-code").textContent()
  // Exercise the production link against the current app under test.
  await page.context().route(
    destination.href.split("#")[0],
    (route) =>
      route.fulfill({
        status: 302,
        headers: {
          location: `${baseUrl}${destination.pathname}${destination.search}${destination.hash}`,
        },
      }),
    { times: 1 },
  )
  const [customize] = await Promise.all([
    page.waitForEvent("popup"),
    open.click(),
  ])
  await expect(
    customize.getByRole("heading", { name: "Customize", exact: true }),
  ).toBeVisible({ timeout: 45000 })
  await expect(customize.getByTestId("package-usage-code")).toHaveText(
    snippet!,
    {
      timeout: 45000,
    },
  )
  await expect(
    customize.locator('[data-schematic-rect-id$="_inner"]').first(),
  ).toBeVisible({ timeout: 45000 })
  const slider = page.getByRole("slider", {
    name: "Output voltage slider",
    exact: true,
  })
  const customizeSlider = customize.getByRole("slider", {
    name: "Output voltage slider",
    exact: true,
  })
  if (await slider.count())
    await expect(customizeSlider).toHaveAttribute(
      "aria-valuetext",
      (await slider.getAttribute("aria-valuetext"))!,
    )
  else
    await expect(
      customize.getByRole("complementary", { name: "Circuit parameters" }),
    ).toHaveCount(0)
  await customize.close()
}

for (const width of [1440, 390]) {
  test(`registry-discovered references and configurations work at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(180000)
    await page.setViewportSize({ width, height: 1000 })
    await page.goto(`${baseUrl}/power-design`)
    await expect(
      page.locator('#design-preview[aria-busy="false"]'),
    ).toBeVisible({ timeout: 45000 })
    const names = await page
      .locator('a[data-reference-id]:not([data-reference-id^="example:"])')
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute("data-reference-id")!),
      )
    expect(names.length).toBeGreaterThan(0)
    for (const name of names) {
      await page.locator(`a[data-reference-id="${name}"]`).click()
      await expect(
        page.locator('#design-preview[aria-busy="false"]'),
      ).toBeVisible({ timeout: 45000 })
      const usage = page.getByTestId("package-usage-code")
      await expect(usage).toContainText(`@tsci/${name.replace("/", ".")}`, {
        timeout: 45000,
      })
      await expect(
        page.getByRole("button", { name: "Copy TSX", exact: true }),
      ).toBeEnabled()
      const stage = await page.locator("[data-preview-stage]").boundingBox()
      const usageSection = await page
        .getByRole("region", { name: "TSX Usage", exact: true })
        .boundingBox()
      expect(usageSection!.y).toBeGreaterThanOrEqual(stage!.y + stage!.height)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true)
      await page.getByRole("button", { name: "Schematic", exact: true }).click()
      await expectDrawingInsideFrame(page)
      await expect(
        page.getByRole("button", { name: "Reset to defaults", exact: true }),
      ).toHaveCount(0)
      const slider = page.getByRole("slider", {
        name: "Output voltage slider",
        exact: true,
      })
      if (await slider.count()) {
        const maximum = Number(await slider.getAttribute("max"))
        const snippets = new Set<string>()
        for (let index = 0; index <= maximum; index++) {
          const previousSnippet = await usage.textContent()
          const previousIndex = await slider.inputValue()
          await slider.fill(String(index))
          await expect(
            page.locator('#design-preview[aria-busy="false"]'),
          ).toBeVisible()
          if (previousIndex !== String(index))
            await expect(usage).not.toHaveText(previousSnippet!)
          snippets.add((await usage.textContent())!)
          await expectDrawingInsideFrame(page)
          const simulation = page.getByRole("button", {
            name: "Simulation",
            exact: true,
          })
          if (await simulation.count()) {
            await simulation.click()
            await expect(
              page.getByLabel("Simulation charts viewer", {
                exact: true,
              }),
            ).toBeVisible()
            await page
              .getByRole("button", { name: "Schematic", exact: true })
              .click()
          }
        }
        expect(snippets.size).toBe(maximum + 1)
        await expect(slider).toHaveValue(String(maximum))
      } else
        await expect(
          page.getByRole("complementary", { name: "Circuit parameters" }),
        ).toHaveCount(0)
      const open = page.getByRole("link", {
        name: "Open Reference",
        exact: true,
      })
      await expect(open).toHaveAttribute("target", "_blank")
      const destination = new URL((await open.getAttribute("href"))!)
      expect(destination.origin).toBe("https://tscircuit.com")
      expect(destination.pathname).toBe(`/${name}/customize`)
      expect(destination.searchParams.get("package_release_id")).toMatch(
        /^[0-9a-f-]{36}$/,
      )
      const geometry = await getDocumentBounds(page.locator("#design-preview"))
      for (const view of ["BOM", "PCB", "3D", "Simulation", "Schematic"]) {
        const tab = page.getByRole("button", { name: view, exact: true })
        if (!(await tab.count())) continue
        await tab.click()
        if (view === "BOM")
          await expect(page.locator("#design-preview table")).toBeVisible()
        if (view === "Simulation")
          await expect(
            page.getByLabel("Simulation charts viewer", { exact: true }),
          ).toBeVisible()
        if (view === "3D") {
          await expect(
            page.getByText("Loading 3D assembly…", { exact: true }),
          ).toBeHidden({ timeout: 45000 })
          await expect(
            page.locator("#design-preview canvas").first(),
          ).toBeVisible({ timeout: 45000 })
        }
        expect(
          await getDocumentBounds(page.locator("#design-preview")),
        ).toEqual(geometry)
      }
      await expectCustomizeHandoff(page)
    }
    await page.getByLabel("Input Minimum (V)", { exact: true }).fill("6")
    await page.getByLabel("Input Maximum (V)", { exact: true }).fill("4")
    await page
      .getByRole("button", { name: "Find Circuits", exact: true })
      .click()
    await expect(
      page.getByText(
        "Input minimum must be less than or equal to input maximum.",
        { exact: true },
      ),
    ).toBeVisible()
    await page.getByLabel("Input Minimum (V)", { exact: true }).fill("4")
    await page.getByLabel("Input Maximum (V)", { exact: true }).fill("5")
    await page.getByLabel("Output Voltage (V)", { exact: true }).fill("1.8")
    await page.getByLabel("Maximum Load (A)", { exact: true }).fill("0.5")
    await page
      .getByRole("button", { name: "Find Circuits", exact: true })
      .click()
    const selectedReference = page.locator(
      'a[data-reference-id][aria-current="true"]',
    )
    await expect(selectedReference.locator("span").nth(2)).toHaveText("1.8")
    await expect(
      page.locator('#design-preview[aria-busy="false"]'),
    ).toBeVisible({ timeout: 45000 })
    const matchedPackage = new URL(
      (await page
        .getByRole("link", { name: "Open Reference", exact: true })
        .getAttribute("href"))!,
    )
    expect(matchedPackage.searchParams.get("preview_file")).toBe(
      new URL(page.url()).searchParams.get("preview_file"),
    )
    const matchedUsage = page.getByTestId("package-usage-code")
    await expect(matchedUsage).toContainText("1.8")
    const snippet = await matchedUsage.textContent()
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"], {
        origin: new URL(baseUrl).origin,
      })
    await page.getByRole("button", { name: "Copy TSX", exact: true }).click()
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(snippet)
    await expectCustomizeHandoff(page)
    await expectDrawingInsideFrame(page)
    await page.getByLabel("Output Voltage (V)", { exact: true }).fill("1000000")
    await page
      .getByRole("button", { name: "Find Circuits", exact: true })
      .click()
    await expect(
      page.getByRole("heading", { name: "No Matching Circuit", exact: true }),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true)
  })
}

test("built-in references are available when the registry is empty or fails", async ({
  page,
}) => {
  await page.route("**/packages/search", (route) =>
    route.fulfill({ status: 503, json: { error: { message: "Unavailable" } } }),
  )
  await page.goto(`${baseUrl}/power-design`)
  await expect(
    page.getByRole("button", { name: "Retry Catalog" }),
  ).toBeVisible()
  const builtIns = page.locator('a[data-reference-id^="example:"]')
  await expect(builtIns).toHaveCount(4)
  await page.unroute("**/packages/search")
  await page.route("**/packages/search", (route) =>
    route.fulfill({ json: { packages: [] } }),
  )
  await page.reload()
  await expect(builtIns).toHaveCount(4)
  await expect(page.getByRole("button", { name: "Retry Catalog" })).toHaveCount(
    0,
  )
  await expect(
    page.getByRole("button", { name: "Find Circuits", exact: true }),
  ).toBeEnabled()
})

test("built-in power references render routed PCBs", async ({ page }) => {
  test.setTimeout(120000)
  await page.route("**/packages/search", (route) =>
    route.fulfill({ json: { packages: [] } }),
  )
  await page.goto(`${baseUrl}/power-design?design=example%3Alm2596`)

  for (const chip of ["lm2596", "tlv62569", "ap63203", "mcp1700"]) {
    await page.locator(`a[data-reference-id="example:${chip}"]`).click()
    const preview = page.locator("#design-preview")
    await expect(preview).toHaveAttribute("aria-busy", "false", {
      timeout: 45000,
    })
    const circuit = await page.evaluate(async () => {
      const worker = (window as Window & { runFrameWorker?: CircuitWebWorker })
        .runFrameWorker
      const elements = await worker?.getCircuitJson()
      return {
        traces: elements?.filter((element) => element.type === "pcb_trace")
          .length,
        pours: elements?.filter((element) => element.type === "pcb_copper_pour")
          .length,
        errors: elements?.filter((element) => element.type.endsWith("_error")),
      }
    })
    expect(circuit.errors, chip).toEqual([])
    expect(circuit.traces, chip).toBeGreaterThan(0)
    expect(circuit.pours, chip).toBeGreaterThan(0)
    const pcb = preview.getByRole("tab", { name: "PCB", exact: true })
    await pcb.click()
    await expect(pcb).toHaveAttribute("aria-selected", "true")
    await expect(page).toHaveURL(/#pcb$/)
  }
})

test("Power Design remains unlisted in desktop and mobile navigation", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(`${baseUrl}/professional-support`)
    if (width === 390)
      await page.getByRole("button", { name: "Open menu", exact: true }).click()
    const product = page
      .getByRole("navigation", { name: "Primary navigation" })
      .locator("details")
      .filter({ hasText: "Online Playground" })
    if (width === 390) await product.locator("summary").click()
    else await product.locator("summary").hover()
    const labels = await product.locator("a").allTextContents()
    const normalized = labels.map((label) => label.trim())
    expect(normalized).not.toContain("Power Design")
    expect(normalized).toContain("Datasheets")
    expect(normalized[0]).toBe("Online Playground")
    await expect(
      page
        .getByRole("navigation", { name: "Primary navigation" })
        .locator('a[href="/power-design"]'),
    ).toHaveCount(0)
  }
})

test("requirements and preview stay stable while references switch", async ({
  page,
}) => {
  test.setTimeout(180000)
  for (const width of [1440, 425, 390]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto(`${baseUrl}/power-design`)
    const requirements = page.getByRole("region", {
      name: "Power Requirements",
      exact: true,
    })
    await expect(requirements).toBeVisible()
    const requirementsBounds = await getDocumentBounds(requirements)
    await expect(
      page.locator('#design-preview[aria-busy="false"]'),
    ).toBeVisible({ timeout: 45000 })
    expect(await getDocumentBounds(requirements)).toEqual(requirementsBounds)
    await expect(page.getByTestId("package-usage-code")).toContainText(
      "@tsci/",
      { timeout: 45000 },
    )
    await expect(
      page.getByRole("tab", { name: "Parameters", exact: true }),
    ).toHaveCount(0)
    const names = await page
      .locator('a[data-reference-id]:not([data-reference-id^="example:"])')
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute("data-reference-id")!),
      )
    for (const name of names) {
      const previewScroll = page.locator("#design-preview").locator("..")
      if (width >= 1024)
        await previewScroll.evaluate((element) => {
          element.scrollTop = element.scrollHeight
        })
      const scrollTop = await previewScroll.evaluate(
        (element) => element.scrollTop,
      )
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.locator(`a[data-reference-id="${name}"]`).click()
      await expect(
        page.locator('#design-preview[aria-busy="false"]'),
      ).toBeVisible({ timeout: 45000 })
      await expect(page.getByTestId("package-usage-code")).toContainText(
        name.replace("/", "."),
        { timeout: 45000 },
      )
      expect(await getDocumentBounds(requirements)).toEqual(requirementsBounds)
      const stageBounds = await getDocumentBounds(
        page.locator("[data-preview-stage]"),
      )
      expect(stageBounds.height).toBe(620)
      if (width >= 1024)
        expect(
          await previewScroll.evaluate((element) => element.scrollTop),
        ).toBe(scrollTop)
      else expect(await page.evaluate(() => window.scrollY)).toBe(0)
      const parameters = page.getByRole("complementary", {
        name: "Circuit parameters",
        exact: true,
      })
      if (await parameters.count()) {
        await expect(parameters).toBeVisible()
        const parameterBounds = await getDocumentBounds(parameters)
        if (width >= 1024)
          expect(parameterBounds.x + parameterBounds.width).toBeLessThanOrEqual(
            stageBounds.x,
          )
        else
          expect(
            parameterBounds.y + parameterBounds.height,
          ).toBeLessThanOrEqual(stageBounds.y)
      }
    }
  }
})
