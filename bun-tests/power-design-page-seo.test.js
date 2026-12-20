import { describe, expect, test } from "bun:test"

const previousDevSsr = process.env.TSC_DEV_SSR
process.env.TSC_DEV_SSR = "true"
const { default: handler } = await import("../api/generated-index.js")
if (previousDevSsr === undefined) delete process.env.TSC_DEV_SSR
else process.env.TSC_DEV_SSR = previousDevSsr

async function getPage(url) {
  const response = {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value
    },
    status(code) {
      this.statusCode = code
      return this
    },
    send(html) {
      this.html = html
    },
  }
  await handler({ url }, response)
  return response
}

describe("power design SEO", () => {
  test.each([
    "/power-design",
    "/power-design/",
    "/power-design?design=example%3Alm2596",
    "/power-designer",
    "/power-designer/",
    "/power-designer?design=example%3Alm2596",
  ])(
    "serves Power Design metadata instead of a user profile for %s",
    async (url) => {
      const { html, statusCode, headers } = await getPage(url)
      expect(statusCode).toBe(200)
      expect(headers["Content-Type"]).toBe("text/html; charset=utf-8")
      expect(html).toContain("<title>Power Design - tscircuit</title>")
      expect(html).toContain(
        '<link rel="canonical" href="https://tscircuit.com/power-design" />',
      )
      expect(html).toContain(
        '<meta property="og:image" content="https://tscircuit.com/tscircuit-logo.png" />',
      )
      expect(html).toContain(
        '<meta name="twitter:image" content="https://tscircuit.com/tscircuit-logo.png" />',
      )
      expect(html).toContain("Design power supply circuits on tscircuit.")
      expect(html).not.toContain("Circuits created by power-design")
      expect(html).not.toContain("github.com/power-design")
    },
  )
})

describe("user profile SEO routing", () => {
  test.each(["/seveibar", "/seveibar/", "/seveibar?utm_source=twitter"])(
    "strips trailing slashes and query params for %s",
    async (url) => {
      const { html, statusCode, headers } = await getPage(url)
      expect(statusCode).toBe(200)
      expect(headers["Content-Type"]).toBe("text/html; charset=utf-8")
      expect(html).toContain("<title>seveibar - tscircuit</title>")
      expect(html).toContain(
        '<link rel="canonical" href="https://tscircuit.com/seveibar" />',
      )
      expect(html).toContain(
        '<meta property="og:image" content="https://github.com/seveibar.png" />',
      )
      expect(html).not.toContain("utm_source=twitter")
    },
  )

  test("does not treat reserved or multi-segment routes as user profiles", async () => {
    const originalFetch = globalThis.fetch
    let fetchCalls = 0
    globalThis.fetch = async (...args) => {
      fetchCalls++
      throw new Error(`Unexpected fetch call: ${args[0]}`)
    }
    try {
      const loginPage = await getPage("/login")
      expect(loginPage.statusCode).toBe(200)
      expect(loginPage.html).not.toContain("Circuits created by login")
      expect(loginPage.html).not.toContain("github.com/login.png")

      const orgsNewPage = await getPage("/orgs/new")
      expect(orgsNewPage.statusCode).toBe(200)
      expect(orgsNewPage.html).not.toContain("Circuits created by new")
      expect(orgsNewPage.html).not.toContain("github.com/new.png")

      const orgsInvitePage = await getPage("/orgs/invite")
      expect(orgsInvitePage.statusCode).toBe(200)
      expect(orgsInvitePage.html).toContain(
        "<title>Organization Invitation - tscircuit</title>",
      )

      expect(fetchCalls).toBe(0)
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
