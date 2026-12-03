import { matchPowerDesigns } from "../../src/lib/power-designer/match"
import {
  getPowerReferenceDetailUrl,
  getPowerReferenceSourceUrl,
} from "../../src/lib/power-designer/links"
import type {
  PowerReferencePackage,
  PowerRequirements,
} from "../../src/lib/power-designer/catalog"

export function searchPowerReferences({
  packages,
  requirements,
  baseUrl,
}: {
  packages: PowerReferencePackage[]
  requirements: PowerRequirements
  baseUrl: string
}) {
  const candidates = packages.flatMap((design) =>
    design.configurations.map((configuration) => ({
      ...design,
      ...configuration,
    })),
  )
  return {
    schemaVersion: 1,
    requirements,
    matches: matchPowerDesigns({ designs: candidates, requirements }).map(
      (design) => {
        const source = getPowerReferenceSourceUrl({
          design,
          file: design.circuitJsonPath,
        })
        return {
          chip: design.chip,
          referenceId: design.id,
          configuration: design.values,
          limits: {
            inputMinVolts: design.inputMinVolts,
            inputMaxVolts: design.inputMaxVolts,
            outputVolts: design.outputVolts,
            maxLoadAmps: design.maxLoadAmps,
          },
          referenceUrl: new URL(
            getPowerReferenceDetailUrl({
              id: design.id,
              selection: {
                file: design.circuitJsonPath,
                release: design.releaseId,
              },
            }),
            baseUrl,
          ).href,
          tsxUrl: source ? new URL(source, baseUrl).href : null,
          datasheetUrl: design.datasheetUrl,
          designSourceUrl: design.sourceUrl,
          repositoryUrl: design.repository?.url ?? null,
          repositoryPath: design.repository?.path ?? null,
        }
      },
    ),
  }
}
