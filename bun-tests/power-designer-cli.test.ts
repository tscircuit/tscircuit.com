import { expect, test } from "bun:test"
import { resolve } from "node:path"
import { parseOptions } from "../scripts/power-designer-cli/options"

const command = resolve("scripts/power-designer.ts")
async function run(args: string[]) {
  const process = Bun.spawn([Bun.which("bun")!, command, ...args], {
    cwd: "/tmp",
    stdout: "pipe",
    stderr: "pipe",
  })
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(process.stdout).text(),
    new Response(process.stderr).text(),
    process.exited,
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
test("the executable finds actual configurations from any working directory", async () => {
  const result = await run(requirements)
  expect(result.exitCode).toBe(0)
  const response = JSON.parse(result.stdout)
  expect(response.schemaVersion).toBe(1)
  expect(response.matches.map((match: { chip: string }) => match.chip)).toEqual(
    ["TPS62160", "TPS5430"],
  )
  for (const match of response.matches) {
    expect(match.referenceUrl).toContain("/power-designer/reference/")
    expect(match.tsxUrl).toEndWith("/index.tsx")
    expect(match.configuration.outputVoltage).toBe(3.3)
    expect(match.repositoryUrl).toBe(
      "https://github.com/tscircuit/tscircuit.com",
    )
  }
})
test("CLI no-match is an empty successful result and invalid inputs are structured errors", async () => {
  const noMatch = await run([
    ...requirements.slice(0, 4),
    "--vout",
    "12",
    "--load",
    "0.5",
    "--json",
  ])
  expect(noMatch.exitCode).toBe(0)
  expect(JSON.parse(noMatch.stdout).matches).toEqual([])
  const invalid = await run(["--vin-min", "20", ...requirements.slice(2)])
  expect(invalid.exitCode).toBe(2)
  expect(invalid.stdout).toBe("")
  expect(JSON.parse(invalid.stderr).error.code).toBe("INVALID_ARGUMENTS")
  expect(() =>
    parseOptions([
      ...requirements,
      "--base-url",
      "https://user:pass@example.com",
    ]),
  ).toThrow()
})
test("CLI loads the website catalog and propagates its origin to variant links", async () => {
  const catalog = await Bun.file("public/power-designer/catalog.json").json()
  const server = Bun.serve({ port: 0, fetch: () => Response.json(catalog) })
  try {
    const result = await run([...requirements, "--base-url", server.url.origin])
    expect(result.exitCode).toBe(0)
    expect(JSON.parse(result.stdout).matches[0].referenceUrl).toStartWith(
      server.url.origin,
    )
  } finally {
    server.stop(true)
  }
  const fail = Bun.serve({
    port: 0,
    fetch: () => new Response("unavailable", { status: 503 }),
  })
  try {
    const result = await run([...requirements, "--base-url", fail.url.origin])
    expect(result.exitCode).toBe(1)
    expect(JSON.parse(result.stderr).error.code).toBe("CATALOG_UNAVAILABLE")
  } finally {
    fail.stop(true)
  }
  expect((await run(["--help"])).exitCode).toBe(0)
})
