import type { AnyCircuitElement } from "circuit-json"
import { validatePowerDesignSimulation } from "../lib/power-design-simulation-artifact"
import { acceptedSimulationCases } from "./cases"

export function createSimulationArtifact({
  id,
  circuitJson,
  source,
  completion,
}: {
  id: string
  circuitJson: AnyCircuitElement[]
  source: string
  completion: {
    rawSampleCount: number
    rawEndSeconds: number
    requestedEndSeconds: number
    errors: string[]
  }
}) {
  const testCase = acceptedSimulationCases.find((item) => item.id === id)
  if (!testCase) throw new Error("No accepted simulation case for this circuit")
  const metadata = circuitJson.find(
    (item) => item.type === "source_project_metadata",
  )
  const coreVersion = metadata?.software_used_string?.match(
    /^@tscircuit\/core@(.+)$/,
  )?.[1]
  if (!coreVersion)
    throw new Error("Missing core renderer version in simulation results")
  const graphs = circuitJson
    .filter((item) => item.type === "simulation_transient_voltage_graph")
    .filter((item) => ["VIN", "VOUT"].includes(item.name ?? ""))
  const output = graphs.find((graph) => graph.name === "VOUT")
  if (!output) throw new Error("Missing VOUT result")
  const tail = output.voltage_levels.slice(
    -Math.max(1, Math.floor(output.voltage_levels.length / 10)),
  )
  const mean = tail.reduce((sum, value) => sum + value, 0) / tail.length
  const experimentId = `power-designer-${id}-nominal`
  const artifact = {
    designId: testCase.designId ?? id,
    configurationValues: testCase.configurationValues,
    sourceSha256: new Bun.CryptoHasher("sha256").update(source).digest("hex"),
    model: testCase.model,
    conditions: {
      inputVolts: testCase.inputVolts,
      loadOhms: testCase.loadOhms,
      durationMs: testCase.durationMs,
      temperatureCelsius: 25,
      initialState: testCase.initialState,
      method: testCase.method,
      solverOptions: testCase.solverOptions,
      passiveModel: "ideal",
      pulseDelayUs: 100,
      riseTimeUs: 10,
    },
    completion: {
      rawSampleCount: completion.rawSampleCount,
      rawEndSeconds: completion.rawEndSeconds,
      requestedEndSeconds: completion.requestedEndSeconds,
      errors: completion.errors,
    },
    comparison: {
      expectedVolts: testCase.expectedVolts,
      tailMeanVolts: mean,
      errorPercent: 100 * (mean / testCase.expectedVolts - 1),
    },
    tooling: { core: coreVersion, adapter: "0.0.20", runtime: "1.7.6" },
    displaySampling:
      "min/max selection from native simulation results; full run audited before sampling",
    records: [
      {
        type: "simulation_experiment",
        simulation_experiment_id: experimentId,
        name: testCase.name,
        experiment_type: "spice_transient_analysis",
        end_time_ms: testCase.durationMs,
        time_per_step: 0.0002,
      },
      ...graphs.map((graph) => {
        const times = graph.timestamps_ms ?? []
        const values = graph.voltage_levels
        const indices = new Set<number>([0, values.length - 1])
        const size = Math.max(1, Math.ceil(values.length / 1000))
        for (let start = 0; start < values.length; start += size) {
          let min = start,
            max = start
          for (let i = start; i < Math.min(start + size, values.length); i++) {
            if (values[i] < values[min]) min = i
            if (values[i] > values[max]) max = i
          }
          indices.add(min)
          indices.add(max)
        }
        const kept = [...indices].sort((a, b) => a - b)
        return {
          type: "simulation_transient_voltage_graph",
          simulation_experiment_id: experimentId,
          simulation_transient_voltage_graph_id: `${experimentId}-${graph.name}`,
          name: graph.name,
          timestamps_ms: kept.map((i) => times[i]),
          voltage_levels: kept.map((i) => values[i]),
          start_time_ms: 0,
          end_time_ms: testCase.durationMs,
          time_per_step: 0.0002,
        }
      }),
    ],
  }
  return validatePowerDesignSimulation({
    artifact,
    source,
    designId: testCase.designId ?? id,
    configurationValues: testCase.configurationValues,
  })
}
