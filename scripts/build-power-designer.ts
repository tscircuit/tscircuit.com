import { Circuit } from "@tscircuit/core"
import { runAllChecks } from "@tscircuit/checks"
import { convertCircuitJsonToSchematicSvg } from "circuit-to-svg"
import { createElement } from "react"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { powerDesigns } from "./lib/power-reference-designs"
import { verifyPowerDesignConnections } from "./lib/verify-power-design-connections"
import { verifyPowerDesignComponents } from "./lib/verify-power-design-components"
import { verifyPowerDesignModels } from "./lib/verify-power-design-models"
import { validatePowerDesignSimulation } from "./lib/power-design-simulation-artifact"
import { getPowerReferenceConfigurations } from "./lib/power-reference-configurations"

for (const design of powerDesigns) {
  const directory = resolve(`public/power-designer/${design.id}`)
  const sourcePath = `${directory}/index.tsx`
  const { default: PowerSupply } = await import(pathToFileURL(sourcePath).href)
  const circuit = new Circuit()
  circuit.add(createElement(PowerSupply))
  await circuit.renderUntilSettled()
  const circuitJson = circuit.getCircuitJson()
  const errors = circuitJson.filter(
    (element) =>
      element.type.endsWith("_error") ||
      element.type === "schematic_element_outside_sheet_warning" ||
      element.type === "schematic_component_overlap_warning",
  )
  if (errors.length) throw new Error(`${design.id}: ${JSON.stringify(errors)}`)
  const connections = await Bun.file(`${directory}/connections.json`).json()
  verifyPowerDesignConnections({ circuitJson, connections })
  const componentsChecked = verifyPowerDesignComponents({
    circuitJson,
    design,
    connections,
  })
  const drcIssues = await runAllChecks(circuitJson)
  if (drcIssues.length)
    throw new Error(`${design.id}: ${JSON.stringify(drcIssues)}`)
  const modelsChecked = verifyPowerDesignModels(circuitJson)
  const sheetIds = new Set(
    circuitJson
      .filter((element) => element.type === "schematic_sheet")
      .map((sheet) => sheet.schematic_sheet_id),
  )
  for (const element of circuitJson) {
    if (
      element.type === "schematic_component" &&
      (!element.schematic_sheet_id || !sheetIds.has(element.schematic_sheet_id))
    )
      throw new Error(
        `${design.id}: ${element.schematic_component_id} has no visible schematic sheet`,
      )
  }
  await Bun.write(
    `${directory}/schematic.svg`,
    convertCircuitJsonToSchematicSvg(circuitJson).replace(/[ \t]+$/gm, ""),
  )
  const source = await Bun.file(sourcePath).text()
  const simulationFile = Bun.file(`${directory}/simulation.json`)
  const simulation = (await simulationFile.exists())
    ? validatePowerDesignSimulation({
        artifact: await simulationFile.json(),
        source,
        designId: design.id,
        configurationValues: getPowerReferenceConfigurations(design).find(
          (configuration) => configuration.outputVolts === design.outputVolts,
        )!.values,
      })
    : undefined
  if (simulation) circuitJson.push(...simulation.records)
  await Bun.write(
    `${directory}/circuit.json`,
    `${JSON.stringify(circuitJson, null, 2)}\n`,
  )
  await Bun.write(
    `${directory}/build.json`,
    `${JSON.stringify(
      {
        sourceSha256: new Bun.CryptoHasher("sha256")
          .update(source)
          .digest("hex"),
        renderer: circuitJson.find(
          (element) => element.type === "source_project_metadata",
        ),
        sourceConnectionsChecked: Object.keys(connections).length,
        componentsChecked,
        drcIssueCount: drcIssues.length,
        modelsChecked,
        simulation: simulation
          ? {
              artifactSha256: new Bun.CryptoHasher("sha256")
                .update(await simulationFile.text())
                .digest("hex"),
              modelScope: simulation.model.scope,
            }
          : undefined,
      },
      null,
      2,
    )}\n`,
  )
  console.log(
    `${design.id}: rendered and checked ${Object.keys(connections).length} pin-to-net connections`,
  )
}
