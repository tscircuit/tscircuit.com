import { expect, test } from "./fixtures/power-designer-test"
import { powerDesigns } from "../scripts/lib/power-reference-designs"
import { getPowerReferenceConfigurations } from "../scripts/lib/power-reference-configurations"

const baseUrl = process.env.POWER_DESIGNER_BASE_URL ?? "http://127.0.0.1:5177"

for (const width of [1440, 390]) {
  test(`all reference configurations stay inside their drawing frames at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto(`${baseUrl}/power-designer`)
    for (const design of powerDesigns) {
      await page.locator(`a[data-reference-id="${design.id}"]`).click()
      const configurations = getPowerReferenceConfigurations(design)
      for (const [index, configuration] of configurations.entries()) {
        if (configurations.length > 1)
          await page
            .getByRole("slider", { name: "Output voltage slider", exact: true })
            .fill(String(index))
        await expect(page.locator("#design-preview")).toHaveAttribute(
          "aria-busy",
          "false",
        )
        const frame = page.locator(
          '#design-preview [data-schematic-rect-id$="_inner"]',
        )
        await expect(frame).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        const overflow = await frame.evaluate((frame) => {
          const boundary = frame.getBoundingClientRect()
          const elements = frame
            .closest("svg")!
            .querySelectorAll(
              '[data-circuit-json-type="schematic_component"], [data-circuit-json-type="schematic_net_label"], [data-circuit-json-type="schematic_trace"]',
            )
          return Array.from(elements)
            .filter((element) => {
              const box = element.getBoundingClientRect()
              // Empty native trace overlay groups have no drawing geometry.
              if (box.width === 0 && box.height === 0) return false
              return (
                box.left < boundary.left - 0.5 ||
                box.right > boundary.right + 0.5 ||
                box.top < boundary.top - 0.5 ||
                box.bottom > boundary.bottom + 0.5
              )
            })
            .map((element) => ({
              kind: element.getAttribute("data-circuit-json-type"),
              text: element.textContent,
            }))
        })
        expect(
          overflow,
          `${design.chip} ${configuration.outputVolts} V at ${width}px`,
        ).toEqual([])
      }
    }
  })
}
