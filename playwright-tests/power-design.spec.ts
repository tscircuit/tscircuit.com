import { expect, test } from "@playwright/test"

const baseUrl = process.env.POWER_DESIGNER_BASE_URL ?? "http://127.0.0.1:5177"

test.beforeEach(async ({ page }) => {
  await page.route("**/packages/search", (route) =>
    route.fulfill({ json: { packages: [] } }),
  )
})

test("legacy links preserve the selected circuit, requirements and view", async ({
  page,
}) => {
  const state = "?design=example%3Aap63203&inputMinVolts=10&maxLoadAmps=1#pcb"
  await page.goto(`${baseUrl}/power-designer${state}`)
  await expect(page).toHaveURL(`${baseUrl}/power-design${state}`)
  await expect(page).toHaveTitle("Power Design - tscircuit")
  await expect(
    page.getByRole("heading", { name: "Power Design", exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "AP63203", exact: true }),
  ).toBeVisible()
})

test("finds built-in circuits across manufacturers and opens their editable source", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/power-design`)
  const reference = (chip: string) =>
    page.locator(`a[data-reference-id="example:${chip}"]`)
  for (const chip of ["lm2596", "tlv62569", "ap63203", "mcp1700"]) {
    await expect(reference(chip)).toBeVisible()
  }
  await page.getByRole("button", { name: "Find Circuits", exact: true }).click()
  await expect(reference("ap63203")).toHaveAttribute("aria-current", "true")
  await expect(reference("mcp1700")).toHaveCount(0)
  const editorLink = page.getByRole("link", {
    name: "Open in Editor",
    exact: true,
  })
  await expect(editorLink).toHaveAttribute(
    "href",
    /\/editor\?.*#data:application\/gzip;base64,/,
  )
  await expect(
    page.getByText("Diodes Incorporated", { exact: true }),
  ).toBeVisible()

  await page.getByLabel("Input Minimum (V)", { exact: true }).fill("4.5")
  await page.getByLabel("Input Maximum (V)", { exact: true }).fill("5.5")
  await page.getByLabel("Maximum Load (A)", { exact: true }).fill("0.1")
  await page.getByRole("button", { name: "Find Circuits", exact: true }).click()
  await expect(reference("tlv62569")).toBeVisible()
  await expect(reference("mcp1700")).toBeVisible()
  await expect(reference("ap63203")).toHaveCount(0)
  await reference("mcp1700").click()
  await expect(
    page.getByRole("heading", { name: "MCP1700", exact: true }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/power-design\?/)
})
