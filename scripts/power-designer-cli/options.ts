import { parseArgs } from "node:util"
import { validatePowerRequirements } from "../../src/lib/power-designer/match"

export const help = `Find reviewed power-supply reference configurations.

bun run power-designer --vin-min 10 --vin-max 14 --vout 3.3 --load 0.5 --json

Required: --vin-min V --vin-max V --vout V --load A
Options:
  --json             Machine-readable, versioned JSON output
  --api-url URL      Registry API origin (defaults to https://api.tscircuit.com)
  --catalog PATH     Explicit offline build-fixture catalog; never a fallback
  --base-url URL     Origin for relative links in an explicit local catalog
  --help             Print this help

Matches contain limits for the actual reference configuration, not chip ratings.
No match is a successful search with an empty matches array. Invalid input exits 2;
loading failures exit 1. No packages are published or simulations launched.
`
export function parseOptions(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      "vin-min": { type: "string" },
      "vin-max": { type: "string" },
      vout: { type: "string" },
      load: { type: "string" },
      json: { type: "boolean" },
      "base-url": { type: "string" },
      "api-url": { type: "string" },
      catalog: { type: "string" },
      help: { type: "boolean" },
    },
    strict: true,
    allowPositionals: false,
  })
  if (values.help) return { help: true as const }
  const requirements = {
    inputMinVolts: Number(values["vin-min"]),
    inputMaxVolts: Number(values["vin-max"]),
    outputVolts: Number(values.vout),
    maxLoadAmps: Number(values.load),
  }
  const error = validatePowerRequirements(requirements)
  if (error) throw new Error(error)
  const baseUrl = parseOrigin({
    option: "--base-url",
    origin: values["base-url"] ?? "https://tscircuit.com",
  })
  const apiUrl = parseOrigin({
    option: "--api-url",
    origin: values["api-url"] ?? "https://api.tscircuit.com",
  })
  return {
    help: false as const,
    requirements,
    json: values.json ?? false,
    baseUrl,
    apiUrl,
    catalog: values.catalog,
  }
}

function parseOrigin({ option, origin }: { option: string; origin: string }) {
  const baseUrl = new URL(origin)
  if (
    !["http:", "https:"].includes(baseUrl.protocol) ||
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.pathname !== "/" ||
    baseUrl.search ||
    baseUrl.hash
  )
    throw new Error(
      `${option} must be an HTTP(S) origin without credentials, path, query or fragment`,
    )
  return baseUrl.origin
}
