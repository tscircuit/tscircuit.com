import { readPowerRequirements } from "./power-requirements"

function readObject(published: unknown): Record<string, unknown> {
  if (!published || typeof published !== "object" || Array.isArray(published))
    throw new Error("Expected a published JSON object")
  return published as Record<string, unknown>
}

function readHttpUrl(published: unknown) {
  if (
    typeof published !== "string" ||
    !["http:", "https:"].includes(new URL(published).protocol)
  )
    throw new Error("Expected an HTTP or HTTPS URL")
  return published
}

function readArtifactPath(published: unknown) {
  if (
    typeof published !== "string" ||
    !/^dist\/[a-zA-Z0-9_./-]+$/.test(published) ||
    published.split("/").includes("..")
  )
    throw new Error("Expected a release artifact path")
  return published
}

export function readPackagePowerMetadata(content_text: string) {
  const published = readObject(JSON.parse(content_text))
  const { chip, configurations } = published
  if (
    published.version !== 1 ||
    typeof chip !== "string" ||
    !chip.trim() ||
    !Array.isArray(configurations) ||
    !configurations.length
  )
    throw new Error("Invalid published power metadata")
  return {
    ...readPowerRequirements(published),
    chip,
    datasheetUrl: readHttpUrl(published.datasheetUrl),
    configurations: configurations.map((configuration: unknown) => {
      const variant = readObject(configuration)
      return {
        ...readPowerRequirements(variant),
        circuitJsonPath: readArtifactPath(variant.circuitJsonPath),
      }
    }),
  }
}
