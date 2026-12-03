import { Circuit } from "@tscircuit/core"
import { runAllChecks } from "@tscircuit/checks"
import { convertCircuitJsonToGltf } from "circuit-json-to-gltf"
import { createElement } from "react"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { gzipSync } from "node:zlib"
import type { AnyCircuitElement } from "circuit-json"
import {
  parsePreviewParameterManifest,
  parameterStateKey,
  type PreviewParameterManifest,
} from "../../src/lib/package-preview-parameters"
import { getPowerReferenceConfigurations } from "./power-reference-configurations"
import { verifyPowerDesignConnections } from "./verify-power-design-connections"
import { verifyPowerDesignComponents } from "./verify-power-design-components"
import { verifyPowerDesignModels } from "./verify-power-design-models"
import { loadPowerReferenceSimulations } from "./load-power-reference-simulations"

import type { PowerDesign } from "../../src/lib/power-designer/catalog"
import { powerReferencePackages } from "../../src/lib/power-designer/references"
import { powerReferenceMetadataSchema } from "../../src/lib/power-designer/reference-catalog"
import {
  writePowerReferenceArtifact,
  hashPowerReferenceArtifact,
} from "./write-power-reference-artifact"

export async function buildPowerReferencePackage(design: PowerDesign) {
  const sourceRoot = resolve("public/power-designer", design.id)
  const rootUrl = `/power-designer/packages/${design.id}`
  const outputRoot = resolve(`public${rootUrl}`)
  const source = await Bun.file(`${sourceRoot}/index.tsx`).text()
  const connections = await Bun.file(`${sourceRoot}/connections.json`).json()
  const configurations = getPowerReferenceConfigurations(design)
  const simulations = await loadPowerReferenceSimulations({
    sourceRoot,
    source,
    designId: design.id,
    configurations,
  })
  const files: { file_path: string; package_file_id: string }[] = []
  const sources: Record<string, string> = {}
  const bundle: Record<string, AnyCircuitElement[]> = {}
  const digests: Record<string, string> = {}
  const variants: PreviewParameterManifest["variants"] = []
  const electrical = []
  const artifacts = { outputRoot, files, digests }
  for (const configuration of configurations) {
    const slug = Object.keys(configuration.values).length
      ? `output-${String(configuration.outputVolts).replace(".", "-")}`
      : "default"
    const directory = `dist/${slug}`
    const circuitJsonPath = `${directory}/circuit.json`
    const props = Object.entries(configuration.values)
      .map(([key, setting]) => `${key}={${JSON.stringify(setting)}}`)
      .join(" ")
    // Exported TSX is self-contained and actually instantiated with the selected
    // props. Render this exact handoff, rather than separately patching JSON.
    const configuredSource = `${source.replace("export default function PowerSupply", "export function PowerSupply")}\nexport default function ConfiguredPowerSupply() {\n  return <PowerSupply${props ? ` ${props}` : ""} />\n}\n`
    const sourcePath = `${directory}/index.tsx`
    await writePowerReferenceArtifact(
      { path: sourcePath, contents: configuredSource },
      artifacts,
    )
    const { default: Supply } = await import(
      pathToFileURL(`${outputRoot}/${sourcePath}`).href
    )
    const circuit = new Circuit()
    circuit.add(createElement(Supply))
    await circuit.renderUntilSettled()
    const circuitJson = circuit.getCircuitJson()
    const errors = circuitJson.filter(
      (element) =>
        element.type.endsWith("_error") ||
        element.type === "schematic_element_outside_sheet_warning" ||
        element.type === "schematic_component_overlap_warning",
    )
    if (errors.length)
      throw new Error(`${design.id}/${slug}: ${JSON.stringify(errors)}`)
    verifyPowerDesignConnections({ circuitJson, connections })
    const componentsChecked = verifyPowerDesignComponents({
      circuitJson,
      design: { ...design, ...configuration },
      connections,
    })
    const drc = await runAllChecks(circuitJson)
    if (drc.length)
      throw new Error(`${design.id}/${slug}: ${JSON.stringify(drc)}`)
    const modelsChecked = verifyPowerDesignModels(circuitJson)
    const simulation = simulations.get(parameterStateKey(configuration.values))
    if (simulation) circuitJson.push(...simulation.artifact.records)
    await writePowerReferenceArtifact(
      { path: circuitJsonPath, contents: `${JSON.stringify(circuitJson)}\n` },
      artifacts,
    )
    const glb = await convertCircuitJsonToGltf(circuitJson, {
      format: "glb",
      boardTextureResolution: 512,
    })
    if (!(glb instanceof ArrayBuffer))
      throw new Error("Expected a binary assembly")
    const glbPath = `${directory}/3d.glb`
    await writePowerReferenceArtifact(
      { path: glbPath, contents: new Uint8Array(glb) },
      artifacts,
    )
    await writePowerReferenceArtifact(
      {
        path: `${directory}/build.json`,
        contents: JSON.stringify({
          sourceSha256: hashPowerReferenceArtifact(configuredSource),
          parameters: configuration.values,
          limits: configuration,
          componentsChecked,
          modelsChecked,
          drcIssueCount: drc.length,
          ...(simulation
            ? {
                simulation: {
                  artifactSha256: simulation.artifactSha256,
                  configurationValues: simulation.artifact.configurationValues,
                },
              }
            : {}),
        }),
      },
      artifacts,
    )
    bundle[circuitJsonPath] = circuitJson
    sources[circuitJsonPath] = sourcePath
    variants.push({ values: configuration.values, circuitJsonPath, glbPath })
    electrical.push({ ...configuration, circuitJsonPath, sourcePath })
    console.log(
      `${design.chip} ${configuration.outputVolts} V: verified configured TSX, ${componentsChecked} components, connectivity, DRC and assembly`,
    )
  }
  const manifest: PreviewParameterManifest = {
    version: 2,
    parameters:
      configurations.length > 1
        ? [
            {
              id: "outputVoltage",
              label: "Output voltage",
              type: "number",
              default: design.outputVolts,
              unit: "V",
              options: configurations.map((configuration) => ({
                value: configuration.outputVolts,
                number: configuration.outputVolts,
              })),
            },
          ]
        : [],
    defaults: configurations.find(
      (configuration) => configuration.outputVolts === design.outputVolts,
    )!.values,
    componentPartNumbers: [
      ...new Set(
        Object.values(bundle).flatMap((circuit) =>
          circuit
            .filter((element) => element.type === "source_component")
            .map((component) => component.manufacturer_part_number!)
            .filter(Boolean),
        ),
      ),
    ],
    bundlePath: "dist/preview-circuits.json.gz",
    variants,
  }
  await writePowerReferenceArtifact(
    { path: manifest.bundlePath, contents: gzipSync(JSON.stringify(bundle)) },
    artifacts,
  )
  await writePowerReferenceArtifact(
    {
      path: "dist/preview.json",
      contents: `${JSON.stringify(manifest, null, 2)}\n`,
    },
    artifacts,
  )
  parsePreviewParameterManifest({ manifest, files })
  const metadata = powerReferenceMetadataSchema.parse({
    version: 1,
    ...design,
    repository: design.repository ?? {
      url: "https://github.com/tscircuit/tscircuit.com",
      path: `public/power-designer/${design.id}/index.tsx`,
    },
    configurations: electrical,
  })
  await writePowerReferenceArtifact(
    {
      path: "dist/power-reference.json",
      contents: `${JSON.stringify(metadata, null, 2)}\n`,
    },
    artifacts,
  )
  const releaseId = hashPowerReferenceArtifact(JSON.stringify(digests))
  const name = powerReferencePackages.find(
    (reference) => reference.id === design.id,
  )!.name
  await Bun.write(
    `${outputRoot}/release.json`,
    `${JSON.stringify({ name, releaseId, manifest, files, sources, artifactSha256: digests }, null, 2)}\n`,
  )
  return {
    ...design,
    repository: design.repository ?? {
      url: "https://github.com/tscircuit/tscircuit.com",
      path: `public/power-designer/${design.id}/index.tsx`,
    },
    name,
    rootUrl,
    releaseId,
    configurations: electrical,
  }
}
