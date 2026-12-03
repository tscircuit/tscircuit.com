import { test as base, expect } from "@playwright/test"
import { installPowerReferenceRegistryFixture } from "./power-reference-registry"

export { expect }
export const test = base.extend({
  page: async ({ page }, use) => {
    const assetProxy = process.env.POWER_DESIGNER_ASSET_PROXY_URL
    const fontProxy = process.env.POWER_DESIGNER_FONT_PROXY_URL
    const proxy = assetProxy ?? fontProxy
    if (proxy) {
      const hosts = assetProxy
        ? /^https:\/\/(?:fonts\.(?:googleapis|gstatic)\.com|cdn\.jsdelivr\.net|jscdn\.tscircuit\.com)\//
        : /^https:\/\/fonts\.(googleapis|gstatic)\.com\//
      // Test-only forwarding preserves upstream TLS validation in Cloud.
      await page.route(hosts, async (route) => {
        const response = await page.request.get(
          `${proxy}?url=${encodeURIComponent(route.request().url())}`,
        )
        const body = await response.body()
        await route.fulfill({
          status: response.status(),
          headers: response.headers(),
          body,
        })
      })
    }
    if (process.env.POWER_DESIGNER_LIVE_REGISTRY !== "1")
      await installPowerReferenceRegistryFixture(page)
    await use(page)
    // Navigation may cancel a font/CDN request after the UI assertions finish.
    await page.unrouteAll({ behavior: "ignoreErrors" })
  },
})
