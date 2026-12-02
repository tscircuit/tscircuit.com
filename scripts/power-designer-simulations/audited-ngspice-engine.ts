import {
  eecircuitResultToSimulationGraphs,
  parseTranParams,
  rewritePspiceCompatibilitySyntax,
  simulationGraphsToCircuitJson,
} from "@tscircuit/ngspice-spice-engine"
import { transientCompleted } from "./transient-completion"

type EngineResult = Parameters<typeof eecircuitResultToSimulationGraphs>[0]
interface SimulationInstance {
  start(): Promise<void>
  setNetList(netlist: string): void
  runSim(): Promise<EngineResult>
  getError(): string[]
  getInfo(): string
}

// Use the same released runtime and converters as the native ngspice adapter.
// Check raw completion before its interpolation can extend a truncated run.
export async function createAuditedNgspiceEngine(directory: string) {
  const url =
    "https://jscdn.tscircuit.com/@tscircuit/eecircuit-engine/1.7.6/+esm"
  const response = await fetch(url)
  if (!response.ok)
    throw new Error(`Failed to load released engine: ${response.status}`)
  const moduleUrl = URL.createObjectURL(
    new Blob([await response.text()], { type: "text/javascript" }),
  )
  const {
    Simulation,
  }: {
    Simulation: new (options: { ngBehavior: string }) => SimulationInstance
  } = await import(moduleUrl)
  URL.revokeObjectURL(moduleUrl)
  const simulation = new Simulation({ ngBehavior: "psa" })
  await simulation.start()
  return {
    simulate: async (netlist: string) => {
      const source = rewritePspiceCompatibilitySyntax(netlist)
      await Bun.write(`${directory}/executed-netlist.cir`, source)
      simulation.setNetList(source)
      let result: EngineResult
      try {
        result = await simulation.runSim()
      } catch (error) {
        await Bun.write(
          `${directory}/engine-audit.json`,
          JSON.stringify(
            {
              completed: false,
              errors: simulation.getError(),
              info: simulation.getInfo(),
            },
            null,
            2,
          ),
        )
        throw error
      }
      const time =
        result.dataType === "real"
          ? (result.data.find((item) => item.type === "time")?.values ?? [])
          : []
      const rawEndSeconds = time.at(-1) ?? null
      const requestedEndSeconds = parseTranParams(source)?.tstop ?? null
      const errors = simulation.getError()
      const completed = transientCompleted({
        rawEndSeconds,
        requestedEndSeconds,
        errors,
      })
      await Bun.write(`${directory}/raw-results.json`, JSON.stringify(result))
      await Bun.write(
        `${directory}/engine-audit.json`,
        JSON.stringify(
          {
            completed,
            rawSampleCount: time.length,
            rawEndSeconds,
            requestedEndSeconds,
            errors,
            info: simulation.getInfo(),
          },
          null,
          2,
        ),
      )
      if (!completed)
        throw new Error(
          `ngspice did not complete the requested transient: raw end ${rawEndSeconds}s, requested ${requestedEndSeconds}s. ${errors.join("\n")}`,
        )
      return {
        simulationResultCircuitJson: simulationGraphsToCircuitJson(
          eecircuitResultToSimulationGraphs(result, source),
          source,
        ),
      }
    },
  }
}
