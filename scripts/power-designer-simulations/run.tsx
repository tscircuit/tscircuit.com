import { Circuit } from "@tscircuit/core"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { acceptedSimulationCases } from "./cases"
import { createTestbench } from "./create-testbench"
import { createAuditedNgspiceEngine } from "./audited-ngspice-engine"
import { requireRegulatorModel } from "./require-regulator-model"
import { createSimulationArtifact } from "./create-artifact"

const testCase = acceptedSimulationCases.find(
  (item) => item.id === process.argv[2],
)
if (!testCase)
  throw new Error(
    `Choose ${acceptedSimulationCases.map((item) => item.id).join(", ")}`,
  )
const modelRoot = process.env.POWER_SPICE_MODEL_DIR
if (!modelRoot)
  throw new Error(
    "Set POWER_SPICE_MODEL_DIR to the extracted official TI packages (see docs/power-designer-simulations.md)",
  )
const modelBytes = await Bun.file(
  resolve(modelRoot, testCase.modelPath),
).arrayBuffer()
if (
  new Bun.CryptoHasher("sha256")
    .update(new Uint8Array(modelBytes))
    .digest("hex") !== testCase.model.sha256
)
  throw new Error("The vendor model differs from the reviewed version")
const modelSource = new TextDecoder("windows-1252")
  .decode(modelBytes)
  .replace(/\r\n/g, "\n")
const modelHeader = modelSource
  .replace(/\n\s*\+/g, " ")
  .match(/^\s*\.subckt\s+(\S+)\s+([^\n]+)/im)
const pinNames = modelHeader?.[2].trim().split(/\s+/) ?? []
if (
  modelHeader?.[1] !== testCase.model.subcircuit ||
  pinNames.length !== Object.keys(testCase.model.pinMapping).length ||
  pinNames.some((pin) => !Object.keys(testCase.model.pinMapping).includes(pin))
)
  throw new Error("Unexpected vendor model pin header")
const directory = resolve(import.meta.dir, "results", testCase.id)
const engine = await createAuditedNgspiceEngine(directory)
const circuit = new Circuit({
  platform: {
    spiceEngineMap: {
      ngspice: {
        simulate: async (netlist: string) => {
          const source =
            testCase.initialState === "operating-point"
              ? netlist.replace(/^(\.tran[^\n]*?)\s+UIC\s*$/gim, "$1")
              : netlist
          return engine.simulate(
            source.replace(
              /^\.END\s*$/im,
              `.temp 25\n.options method=${testCase.method}\n${testCase.solverOptions}\n.END`,
            ),
          )
        },
      },
    },
  },
})
circuit.pcbDisabled = true
const sourceDirectory = resolve(
  "public/power-designer",
  testCase.designId ?? testCase.id,
)
const { default: PowerSupply } = await import(
  pathToFileURL(`${sourceDirectory}/index.tsx`).href
)
circuit.add(
  createTestbench({
    supply: PowerSupply(testCase.configurationValues),
    inputVolts: testCase.inputVolts,
    loadOhms: testCase.loadOhms,
    duration: `${testCase.durationMs}ms`,
    name: testCase.name,
    spiceModel: (
      <spicemodel
        source={`${testCase.model.parameters ?? ""}\n${modelSource}`}
        spicePinMapping={testCase.model.pinMapping}
      />
    ),
  }),
)
await circuit.renderUntilSettled()
const circuitJson = circuit.getCircuitJson()
requireRegulatorModel(circuitJson)
const errors = circuitJson.filter((element) => element.type.endsWith("_error"))
if (errors.length) throw new Error(JSON.stringify(errors))
const source = await Bun.file(`${sourceDirectory}/index.tsx`).text()
const artifact = createSimulationArtifact({
  id: testCase.id,
  circuitJson,
  source,
  completion: await Bun.file(`${directory}/engine-audit.json`).json(),
})
const target = process.argv.includes("--write-artifact")
  ? testCase.designId
    ? `${sourceDirectory}/simulations/${testCase.id}.json`
    : `${sourceDirectory}/simulation.json`
  : `${directory}/simulation.json`
await Bun.write(target, `${JSON.stringify(artifact, null, 2)}\n`)
console.log(
  `${testCase.id}: ${artifact.comparison.tailMeanVolts.toFixed(6)} V; saved ${target}`,
)
