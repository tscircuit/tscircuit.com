import { parameterStateKey } from "../../src/lib/package-preview-parameters"
import { validatePowerDesignSimulation } from "./power-design-simulation-artifact"
import { hashPowerReferenceArtifact } from "./write-power-reference-artifact"

export async function loadPowerReferenceSimulations({
  sourceRoot,
  source,
  designId,
  configurations,
}: {
  sourceRoot: string
  source: string
  designId: string
  configurations: { values: Record<string, number> }[]
}) {
  const simulations = new Map<
    string,
    {
      artifact: ReturnType<typeof validatePowerDesignSimulation>
      artifactSha256: string
    }
  >()
  const paths = [
    ...((await Bun.file(`${sourceRoot}/simulation.json`).exists())
      ? ["simulation.json"]
      : []),
    ...Array.from(new Bun.Glob("simulations/*.json").scanSync(sourceRoot)),
  ]
  for (const path of paths) {
    const contents = await Bun.file(`${sourceRoot}/${path}`).text()
    const artifact = validatePowerDesignSimulation({
      artifact: JSON.parse(contents),
      source,
      designId,
    })
    const key = parameterStateKey(artifact.configurationValues)
    if (
      !configurations.some(
        (configuration) => parameterStateKey(configuration.values) === key,
      )
    )
      throw new Error(`${designId}: simulation has no published configuration`)
    if (simulations.has(key))
      throw new Error(`${designId}: duplicate simulation for a configuration`)
    simulations.set(key, {
      artifact,
      artifactSha256: hashPowerReferenceArtifact(contents),
    })
  }
  return simulations
}
