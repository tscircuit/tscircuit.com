import { afterAll, expect, test } from "bun:test"
import { resolve } from "node:path"
import { parseOptions } from "../scripts/power-designer-cli/options"

const command = resolve("scripts/power-designer.ts")
const catalog = await Bun.file("public/power-designer/catalog.json").json()
const references = await Promise.all(
  catalog.packages.map(
    async (pkg: { rootUrl: string; name: string }, index: number) => ({
      name: pkg.name,
      releaseId: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
      metadata: await Bun.file(
        `public${pkg.rootUrl}/dist/power-reference.json`,
      ).json(),
    }),
  ),
)
const requests: string[] = []
const registry = Bun.serve({
  port: 0,
  fetch(request) {
    const url = new URL(request.url)
    requests.push(url.pathname)
    if (url.pathname === "/datasheets/list_reference_designs")
      return Response.json({
        reference_designs: references
          .filter(
            (reference) =>
              reference.metadata.chip === url.searchParams.get("chip_name"),
          )
          .map((reference) => ({
            name: reference.name,
            package_release_id: reference.releaseId,
          })),
      })
    if (url.pathname === "/package_files/get") {
      const reference = references.find(
        (reference) =>
          reference.releaseId === url.searchParams.get("package_release_id"),
      )
      if (
        reference &&
        url.searchParams.get("file_path") === "dist/power-reference.json"
      )
        return Response.json({
          package_file: { content_text: JSON.stringify(reference.metadata) },
        })
    }
    return new Response("Unexpected registry route", { status: 404 })
  },
})
afterAll(() => registry.stop(true))

async function run({
  args,
  apiUrl = registry.url.origin,
}: { args: string[]; apiUrl?: string }) {
  const child = Bun.spawn([command, ...args, "--api-url", apiUrl], {
    cwd: "/tmp",
    stdout: "pipe",
    stderr: "pipe",
  })
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  return { stdout, stderr, exitCode }
}
const requirements = [
  "--vin-min",
  "10",
  "--vin-max",
  "14",
  "--vout",
  "3.3",
  "--load",
  "0.5",
  "--json",
]

test("the executable fetches registry releases and matches their metadata from any working directory", async () => {
  const result = await run({ args: requirements })
  expect(result.exitCode).toBe(0)
  const response = JSON.parse(result.stdout)
  expect(response.schemaVersion).toBe(1)
  expect(response.matches.map((match: { chip: string }) => match.chip)).toEqual(
    ["TPS62160", "TPS5430"],
  )
  for (const match of response.matches) {
    expect(match.referenceUrl).toStartWith(
      "https://tscircuit.com/shibosoftwaredev/power-reference-",
    )
    expect(match.tsxUrl).toContain("/blob/dist/")
    expect(match.configuration.outputVoltage).toBe(3.3)
    expect(match.repositoryUrl).toBe(
      "https://github.com/tscircuit/tscircuit.com",
    )
  }
  expect(
    requests.filter((path) => path === "/datasheets/list_reference_designs"),
  ).toHaveLength(5)
  expect(requests.filter((path) => path === "/package_files/get")).toHaveLength(
    5,
  )
})
test("CLI no-match is successful and invalid requirements and API origins are structured errors", async () => {
  const noMatch = await run({
    args: [
      ...requirements.slice(0, 4),
      "--vout",
      "12",
      "--load",
      "0.5",
      "--json",
    ],
  })
  expect(noMatch.exitCode).toBe(0)
  expect(JSON.parse(noMatch.stdout).matches).toEqual([])
  const invalid = await run({
    args: ["--vin-min", "20", ...requirements.slice(2)],
  })
  expect(invalid.exitCode).toBe(2)
  expect(invalid.stdout).toBe("")
  expect(JSON.parse(invalid.stderr).error.code).toBe("INVALID_ARGUMENTS")
  expect(() =>
    parseOptions([
      ...requirements,
      "--api-url",
      "https://user:pass@example.com",
    ]),
  ).toThrow()
})
test("CLI registry failure has no local fallback", async () => {
  const fail = Bun.serve({
    port: 0,
    fetch: () => new Response("unavailable", { status: 503 }),
  })
  try {
    const result = await run({ args: requirements, apiUrl: fail.url.origin })
    expect(result.exitCode).toBe(1)
    expect(result.stdout).toBe("")
    expect(JSON.parse(result.stderr).error.code).toBe("CATALOG_UNAVAILABLE")
  } finally {
    fail.stop(true)
  }
  expect((await run({ args: ["--help"] })).exitCode).toBe(0)
})
