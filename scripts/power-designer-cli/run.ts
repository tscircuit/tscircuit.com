import { parsePowerReferenceCatalog } from "../../src/lib/power-designer/reference-catalog"
import { loadRegistryPowerReferenceCatalog } from "../../src/lib/power-designer/registry-reference-catalog"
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
    const packages = options.catalog
      ? parsePowerReferenceCatalog(await Bun.file(options.catalog).json())
      : await loadRegistryPowerReferenceCatalog({
          apiBaseUrl: options.apiUrl,
          signal: AbortSignal.timeout(30000),
        })
    const result = searchPowerReferences({
      packages,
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
