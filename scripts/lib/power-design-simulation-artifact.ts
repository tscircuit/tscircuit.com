import {
  simulation_experiment,
  simulation_transient_voltage_graph,
} from "circuit-json"
import { z } from "zod"
import { parameterStateKey } from "../../src/lib/package-preview-parameters"
import { transientCompleted } from "../power-designer-simulations/transient-completion"

const finite = z.number().finite()
const sha256 = z.string().regex(/^[a-f0-9]{64}$/)
export const powerDesignSimulationSchema = z
  .object({
    designId: z.string(),
    configurationValues: z.record(finite),
    sourceSha256: sha256,
    model: z
      .object({
        packageUrl: z.string().url(),
        sha256,
        subcircuit: z.string(),
        pinMapping: z.record(z.string()),
        scope: z.enum(["exact-part", "family-model"]),
        description: z.string(),
        parameters: z.string().optional(),
      })
      .strict(),
    conditions: z
      .object({
        inputVolts: finite.positive(),
        loadOhms: finite.positive(),
        durationMs: finite.positive(),
        temperatureCelsius: finite,
        initialState: z.enum(["operating-point", "uic"]),
        method: z.enum(["gear", "trap"]),
        solverOptions: z.string(),
        passiveModel: z.literal("ideal"),
        pulseDelayUs: finite,
        riseTimeUs: finite,
      })
      .strict(),
    completion: z
      .object({
        rawSampleCount: z.number().int().positive(),
        rawEndSeconds: finite.positive(),
        requestedEndSeconds: finite.positive(),
        errors: z.array(z.string()),
      })
      .strict(),
    comparison: z
      .object({
        expectedVolts: finite.positive(),
        tailMeanVolts: finite,
        errorPercent: finite,
      })
      .strict(),
    tooling: z
      .object({ core: z.string(), adapter: z.string(), runtime: z.string() })
      .strict(),
    displaySampling: z.literal(
      "min/max selection from native simulation results; full run audited before sampling",
    ),
    records: z.array(
      z.union([
        simulation_experiment.innerType().strict().pipe(simulation_experiment),
        simulation_transient_voltage_graph.strict(),
      ]),
    ),
  })
  .strict()

export type PowerDesignSimulationArtifact = z.infer<
  typeof powerDesignSimulationSchema
>

export function validatePowerDesignSimulation({
  artifact,
  source,
  designId,
  configurationValues,
}: {
  artifact: unknown
  source: string
  designId: string
  configurationValues?: Record<string, number>
}) {
  const parsed = powerDesignSimulationSchema.parse(artifact)
  const sourceSha256 = new Bun.CryptoHasher("sha256")
    .update(source)
    .digest("hex")
  if (parsed.designId !== designId || parsed.sourceSha256 !== sourceSha256)
    throw new Error(`${designId}: simulation is stale for this circuit source`)
  if (
    !transientCompleted(parsed.completion) ||
    Math.abs(
      parsed.conditions.durationMs - parsed.completion.rawEndSeconds * 1000,
    ) > 1e-6
  )
    throw new Error(
      `${designId}: simulation did not complete the declared duration`,
    )
  if (
    configurationValues &&
    parameterStateKey(parsed.configurationValues) !==
      parameterStateKey(configurationValues)
  )
    throw new Error(
      `${designId}: simulation belongs to a different configuration`,
    )
  const experiments = parsed.records.filter(
    (record) => record.type === "simulation_experiment",
  )
  const graphs = parsed.records.filter(
    (record) => record.type === "simulation_transient_voltage_graph",
  )
  if (
    experiments.length !== 1 ||
    graphs.length !== 2 ||
    new Set(graphs.map((graph) => graph.name)).size !== 2 ||
    !graphs.some((graph) => graph.name === "VIN") ||
    !graphs.some((graph) => graph.name === "VOUT")
  )
    throw new Error(
      `${designId}: expected one experiment with VIN/VOUT results`,
    )
  for (const graph of graphs) {
    const times = graph.timestamps_ms ?? []
    if (
      graph.simulation_experiment_id !==
        experiments[0].simulation_experiment_id ||
      times.length < 2 ||
      times.length !== graph.voltage_levels.length ||
      times[0] !== 0 ||
      Math.abs(times.at(-1)! - parsed.conditions.durationMs) > 1e-6 ||
      times.some(
        (time, i) => !Number.isFinite(time) || (i > 0 && time <= times[i - 1]),
      ) ||
      graph.voltage_levels.some((value) => !Number.isFinite(value))
    )
      throw new Error(`${designId}: invalid or incomplete simulation samples`)
  }
  return parsed
}
