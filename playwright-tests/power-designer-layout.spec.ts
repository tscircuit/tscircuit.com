import { expect, test, type Page } from "@playwright/test"
import { powerDesigns } from "../src/lib/power-designer/catalog"

test.use({
  launchOptions: {
    // Headless Chromium normally hides scrollbars, masking width regressions.
    ignoreDefaultArgs: ["--hide-scrollbars"],
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {}),
  },
})

const baseUrl = process.env.POWER_DESIGNER_BASE_URL ?? "http://127.0.0.1:5177"

test.beforeEach(async ({ page }) => {
  // Optional TLS-validating font forwarder for Cloud browser environments.
  const fontProxy = process.env.POWER_DESIGNER_FONT_PROXY_URL
  if (!fontProxy) return
  await page.route(
    /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
    async (route) => {
      const response = await page.request.get(
        `${fontProxy}?url=${encodeURIComponent(route.request().url())}`,
      )
      await route.fulfill({ response })
    },
  )
})

async function getFormGeometry(page: Page) {
  return page
    .getByRole("region", { name: "Power requirements", exact: true })
    .evaluate((section) =>
      [
        section.closest("main")!,
        ...section.querySelectorAll("select, input, button"),
      ].map((element) => {
        const { x, width } = element.getBoundingClientRect()
        return { x, width }
      }),
    )
}

async function getPreviewGeometry(page: Page) {
  return page.locator("#design-preview").evaluate((section) =>
    [section, section.querySelector('[aria-label="Copy TSX"]')!].map(
      (element) => {
        const { x, y, width } = element.getBoundingClientRect()
        return { x, width, offsetTop: y - section.getBoundingClientRect().y }
      },
    ),
  )
}

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1440, height: 1200 },
  { width: 1023, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 740 },
]) {
  test(`scrollbars keep controls aligned at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    test.setTimeout(90000)
    await page.setViewportSize(viewport)
    await page.goto(`${baseUrl}/power-designer`)
    await expect(
      page.getByRole("button", { name: "Search schematic" }),
    ).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const formGeometry = await getFormGeometry(page)
    const previewGeometry = await getPreviewGeometry(page)

    for (const design of powerDesigns) {
      await page
        .locator(`a[href="/power-designer?design=${design.id}"]`)
        .click()
      await expect(
        page.getByRole("button", { name: "Copy TSX", exact: true }),
      ).toBeEnabled()
      expect(await getFormGeometry(page)).toEqual(formGeometry)
      expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
    }

    await page.getByRole("button", { name: "Find circuits" }).click()
    await expect(
      page.getByRole("heading", { name: "1 matching design", exact: true }),
    ).toBeVisible()
    expect(await getFormGeometry(page)).toEqual(formGeometry)
    expect(await getPreviewGeometry(page)).toEqual(previewGeometry)

    for (const tab of ["Details", "Source", "Schematic"]) {
      await page.getByRole("tab", { name: tab, exact: true }).click()
      expect(await getFormGeometry(page)).toEqual(formGeometry)
      expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
      if (tab !== "Schematic") {
        const pane = page.getByRole("tabpanel")
        const scroll = await pane.evaluate((element) => {
          const content = element.querySelector("pre") ?? element
          return {
            height: content.clientHeight,
            scrollHeight: content.scrollHeight,
          }
        })
        expect(scroll.scrollHeight).toBeLessThanOrEqual(scroll.height + 1)
      }
    }

    await page
      .getByRole("combobox", { name: "Preset", exact: true })
      .selectOption("battery-3v3")
    await expect(
      page.getByRole("heading", { name: "2 matching designs", exact: true }),
    ).toBeVisible()
    expect(await getFormGeometry(page)).toEqual(formGeometry)
    await page.getByRole("button", { name: "Browse all 5" }).click()
    expect(await getFormGeometry(page)).toEqual(formGeometry)

    await page.getByLabel("Output voltage (V)", { exact: true }).fill("12")
    await page.getByRole("button", { name: "Find circuits" }).click()
    await expect(
      page.getByRole("heading", { name: "No matching circuit", exact: true }),
    ).toBeVisible()
    expect(await getFormGeometry(page)).toEqual(formGeometry)
    await page
      .getByRole("button", { name: "Browse catalog", exact: true })
      .click()
    expect(await getFormGeometry(page)).toEqual(formGeometry)
    expect(await getPreviewGeometry(page)).toEqual(previewGeometry)

    await page.getByLabel("Input minimum (V)").fill("20")
    await page.getByRole("button", { name: "Find circuits" }).click()
    await expect(page.getByRole("alert")).toContainText(
      "minimum must be less than or equal",
    )
    expect(await getFormGeometry(page)).toEqual(formGeometry)
    await page
      .getByRole("combobox", { name: "Preset", exact: true })
      .selectOption("12v-5v")
    await expect(
      page.getByRole("heading", { name: "1 matching design", exact: true }),
    ).toBeVisible()
    expect(await getFormGeometry(page)).toEqual(formGeometry)
    expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true)
  })
}

test("preview width survives loading, failure and retry with visible scrollbars", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  let failRequest = () => {}
  const pendingRequest = new Promise<void>((resolve) => {
    failRequest = resolve
  })
  const artifact = "**/power-designer/tps62160-3v3/circuit.json"
  await page.route(artifact, async (route) => {
    await pendingRequest
    await route.fulfill({ status: 503, body: "unavailable" })
  })
  await page.goto(`${baseUrl}/power-designer`)
  await expect(
    page.getByText("Loading circuit preview…", { exact: true }),
  ).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const previewGeometry = await getPreviewGeometry(page)
  failRequest()
  await expect(page.getByRole("alert")).toContainText("Unable to load")
  expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
  await page.unroute(artifact)
  await page.getByRole("button", { name: "Retry preview" }).click()
  await expect(
    page.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
})
