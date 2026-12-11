import { expect, test } from "@playwright/test"
import {
  createSwitchSimulation,
  mockSimulationPackage,
} from "./fixtures/switch-simulation"

test.describe.configure({ timeout: 65_000 })

let circuitJson: Awaited<ReturnType<typeof createSwitchSimulation>>
test.beforeAll(async () => {
  circuitJson = await createSwitchSimulation()
  const graph = circuitJson.find(
    (element) => element.type === "simulation_transient_voltage_graph",
  )
  expect(graph?.voltage_levels).toHaveLength(401)
  expect(
    circuitJson.filter((element) => element.type.includes("error")),
  ).toEqual([])
})

for (const width of [1440, 390]) {
  test(`saved simulation supports inspection and retains its state across tabs (${width}px)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 })
    await mockSimulationPackage(page, circuitJson)
    await page.goto(
      "http://127.0.0.1:5177/testuser/my-test-board/customize#simulation",
    )
    const viewer = page.getByLabel("Simulation charts viewer", { exact: true })
    const chart = viewer.getByRole("img", {
      name: "Voltage versus Time",
      exact: true,
    })
    await expect(chart).toBeVisible({ timeout: 20_000 })
    await expect(viewer.locator("select")).toHaveCount(0)
    await chart.click({ position: { x: 100, y: 100 } })
    await expect(
      viewer.getByRole("button", { name: "Unpin", exact: true }),
    ).toBeVisible()
    await page.getByRole("button", { name: "Schematic", exact: true }).click()
    await expect(viewer).toBeHidden()
    await page.getByRole("button", { name: "Simulation", exact: true }).click()
    await expect(
      viewer.getByRole("button", { name: "Unpin", exact: true }),
    ).toBeVisible()
    const trace = viewer.getByRole("button", {
      name: "Toggle VOUT",
      exact: true,
    })
    await trace.click()
    await expect(trace).toHaveAttribute("aria-pressed", "false")
    await trace.click()
    await expect(trace).toHaveAttribute("aria-pressed", "true")
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
  })
}
