import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures/power-designer-test"
import { getPowerReferenceFixtureRoute } from "./fixtures/power-reference-registry"
import { powerDesigns } from "../scripts/lib/power-reference-designs"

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
    [section, section.querySelector('a[download$=".pdf"]')!].map((element) => {
      const { x, y, width } = element.getBoundingClientRect()
      return { x, width, offsetTop: y - section.getBoundingClientRect().y }
    }),
  )
}

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1440, height: 1200 },
  { width: 1023, height: 900 },
  { width: 1050, height: 900 },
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
    ).toBeVisible({ timeout: 30000 })
    await page.evaluate(() => document.fonts.ready)
    const formGeometry = await getFormGeometry(page)
    const previewGeometry = await getPreviewGeometry(page)
    const panel = page.getByRole("complementary", {
      name: "Circuit parameters",
    })
    await expect(
      panel.getByRole("heading", { name: "Parameters", exact: true }),
    ).toBeVisible()
    await expect(panel.getByRole("button", { name: /Reset/ })).toHaveCount(0)
    const panelBox = (await panel.boundingBox())!
    const stageBox = (await page.locator("[data-preview-stage]").boundingBox())!
    const toolbarBox = (await page
      .getByRole("group", { name: "Circuit view" })
      .boundingBox())!
    expect(toolbarBox.y + toolbarBox.height).toBeLessThanOrEqual(panelBox.y)
    if ([1280, 1440, 1023].includes(viewport.width)) {
      expect(panelBox.x + panelBox.width).toBeLessThan(stageBox.x)
      expect(panelBox.y).toBe(stageBox.y)
      expect(panelBox.height).toBe(stageBox.height)
    } else {
      expect(panelBox.x).toBe(stageBox.x)
      expect(panelBox.y + panelBox.height).toBeLessThan(stageBox.y)
      expect(panelBox.height).toBeLessThan(200)
    }

    for (const design of powerDesigns) {
      await page.locator(`a[data-reference-id="${design.id}"]`).click()
      await expect(page.locator("#design-preview")).toHaveAttribute(
        "aria-busy",
        "false",
      )
      expect(await getFormGeometry(page)).toEqual(formGeometry)
      expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
    }

    await page.getByRole("button", { name: "Find circuits" }).click()
    await expect(
      page.getByRole("heading", { name: "2 matching designs", exact: true }),
    ).toBeVisible()
    expect(await getFormGeometry(page)).toEqual(formGeometry)
    expect(await getPreviewGeometry(page)).toEqual(previewGeometry)

    for (const view of ["PCB", "BOM", "Schematic"]) {
      await page.getByRole("button", { name: view, exact: true }).click()
      expect(await getFormGeometry(page)).toEqual(formGeometry)
      expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true)
    }

    await page.getByLabel("Input minimum (V)").fill("3.7")
    await page.getByLabel("Input maximum (V)").fill("4.2")
    await page.getByRole("button", { name: "Find circuits" }).click()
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
    await page.getByLabel("Input minimum (V)").fill("10")
    await page.getByLabel("Input maximum (V)").fill("14")
    await page.getByLabel("Output voltage (V)", { exact: true }).fill("5")
    await page.getByRole("button", { name: "Find circuits" }).click()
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
  test.setTimeout(90000)
  await page.setViewportSize({ width: 1280, height: 720 })
  let failRequest = () => {}
  const pendingRequest = new Promise<void>((resolve) => {
    failRequest = resolve
  })
  const artifact = getPowerReferenceFixtureRoute({
    id: "tps62160-3v3",
    route: "download",
    filePath: "dist/preview-circuits.json.gz",
  })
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
  await page.getByRole("button", { name: "Retry", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Search schematic" }),
  ).toBeVisible()
  expect(await getPreviewGeometry(page)).toEqual(previewGeometry)
})

for (const width of [1440, 390]) {
  test(`parameter panel keeps the viewer in place while metadata loads at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 })
    let finishMetadata = () => {}
    const pending = new Promise<void>((resolve) => {
      finishMetadata = resolve
    })
    await page.route(
      getPowerReferenceFixtureRoute({
        id: "tps62160-3v3",
        route: "get",
        filePath: "dist/preview.json",
      }),
      async (route) => {
        await pending
        await route.fallback()
      },
    )
    await page.goto(`${baseUrl}/power-designer?design=tps62160-3v3`)
    await expect(
      page.getByText("Loading circuit preview…", { exact: true }),
    ).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const stage = page.locator("[data-preview-stage]")
    const before = await stage.boundingBox()
    finishMetadata()
    await expect(
      page.getByRole("slider", { name: "Output voltage slider", exact: true }),
    ).toBeEnabled()
    await expect(
      page.getByRole("button", { name: "Search schematic" }),
    ).toBeVisible()
    expect(await stage.boundingBox()).toEqual(before)
  })
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`switching native views preserves the scrolled frame at ${viewport.width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000)
    await page.setViewportSize(viewport)
    let finishModels = () => {}
    const models = new Promise<void>((resolve) => {
      finishModels = resolve
    })
    await page.route(
      (url) =>
        url.pathname.endsWith("/package_files/download") &&
        url.searchParams.get("package_file_id")?.endsWith("/3d.glb") === true,
      async (route) => {
        await models
        await route.fallback()
      },
    )
    await page.goto(`${baseUrl}/power-designer?design=tps62160-3v3`)
    await expect(
      page.getByRole("button", { name: "Search schematic" }),
    ).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.locator("#design-preview").evaluate((section) => {
      if (
        section.parentElement!.scrollHeight >
        section.parentElement!.clientHeight
      ) {
        section.parentElement!.scrollTop = 80
      } else {
        window.scrollTo(
          0,
          section.getBoundingClientRect().top + window.scrollY - 20,
        )
      }
    })
    const geometry = () =>
      page.locator("#design-preview").evaluate((section) => ({
        windowScroll: window.scrollY,
        scrollTop: section.parentElement!.scrollTop,
        scrollHeight: section.parentElement!.scrollHeight,
        boxes: [
          section.querySelector("h2")!,
          section.querySelector('[aria-label="Circuit view"]')!,
          section.querySelector("[data-preview-stage]")!,
        ].map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect()
          return { x, y, width, height }
        }),
      }))
    const initial = await geometry()
    for (const view of ["PCB", "BOM", "Simulation", "Schematic", "3D"]) {
      await page.getByRole("button", { name: view, exact: true }).click()
      if (view === "PCB")
        await expect(page.locator("canvas").first()).toBeVisible()
      if (view === "BOM")
        await expect(
          page.locator("#design-preview").getByRole("table"),
        ).toBeVisible()
      if (view === "Simulation")
        await expect(
          page.getByRole("img", { name: "Circuit Simulation", exact: true }),
        ).toBeVisible()
      if (view === "3D")
        await expect(
          page.getByText("Loading 3D preview…", { exact: true }),
        ).toBeVisible()
      expect(await geometry()).toEqual(initial)
    }
    finishModels()
    await expect(
      page.getByRole("button", { name: "Click to Interact", exact: true }),
    ).toBeVisible({ timeout: 30000 })
    expect(await geometry()).toEqual(initial)
    for (const view of [
      "Schematic",
      "BOM",
      "3D",
      "PCB",
      "Simulation",
      "Schematic",
    ]) {
      await page.getByRole("button", { name: view, exact: true }).click()
      expect(await geometry()).toEqual(initial)
    }
  })
}
