import { resolve } from "node:path"
import { parsePowerReferenceCatalog } from "../../src/lib/power-designer/reference-catalog"
import { help, parseOptions } from "./options"
import { searchPowerReferences } from "./search"

export async function runPowerDesigner(args: string[]) {
  let options: ReturnType<typeof parseOptions>
  try {
    options = parseOptions(args)
  } catch (error) {
    console.error(
      args.includes("--json")
        ? JSON.stringify({
            schemaVersion: 1,
            error: {
              code: "INVALID_ARGUMENTS",
              message: error instanceof Error ? error.message : String(error),
            },
          })
        : String(error),
    )
    return 2
  }
  if (options.help) {
    console.log(help)
    return 0
  }
  try {
    let catalog: unknown
    if (options.remote) {
      const response = await fetch(
        `${options.baseUrl}/power-designer/catalog.json`,
        { signal: AbortSignal.timeout(30000) },
      )
      if (!response.ok)
        throw new Error(`Catalog request failed: HTTP ${response.status}`)
      catalog = await response.json()
    } else
      catalog = await Bun.file(
        options.catalog ??
          resolve(import.meta.dir, "../../public/power-designer/catalog.json"),
      ).json()
    const result = searchPowerReferences({
      packages: parsePowerReferenceCatalog(catalog),
      requirements: options.requirements,
      baseUrl: options.baseUrl,
    })
    if (options.json) console.log(JSON.stringify(result, null, 2))
    else if (!result.matches.length)
      console.log("No matching reference configuration.")
    else
      for (const match of result.matches)
        console.log(
          `${match.chip} · ${match.limits.outputVolts} V · ${match.limits.inputMinVolts}–${match.limits.inputMaxVolts} V input · up to ${match.limits.maxLoadAmps} A\n${match.referenceUrl}\nRepository: ${match.repositoryUrl} (${match.repositoryPath})\nTSX: ${match.tsxUrl}\n`,
        )
    return 0
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(
      options.json
        ? JSON.stringify({
            schemaVersion: 1,
            error: { code: "CATALOG_UNAVAILABLE", message },
          })
        : message,
    )
    return 1
  }
}
