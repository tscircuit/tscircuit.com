import { describe, expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { getCircuitPreviewViews } from "../src/lib/get-circuit-preview-views"
import { powerDesigns } from "../scripts/lib/power-reference-designs"

const experiment: AnyCircuitElement = {
  type: "simulation_experiment",
  simulation_experiment_id: "test-experiment",
  name: "Viewer fixture",
  experiment_type: "spice_transient_analysis",
}
const graph: AnyCircuitElement = {
  type: "simulation_transient_voltage_graph",
  simulation_transient_voltage_graph_id: "test-graph",
  simulation_experiment_id: "test-experiment",
  timestamps_ms: [0, 1, 2],
  voltage_levels: [0, 1, 0],
  time_per_step: 1,
  start_time_ms: 0,
  end_time_ms: 2,
  name: "Test waveform",
}
const viewIds = (circuit: AnyCircuitElement[]) =>
  getCircuitPreviewViews(circuit).map((view) => view.id)

describe("circuit preview capabilities", () => {
  for (const design of powerDesigns) {
    test(`${design.id}: derives views from actual artifacts`, async () => {
      const circuit: AnyCircuitElement[] = await Bun.file(
        `public/power-designer/${design.id}/circuit.json`,
      ).json()
      const simulationViews = ["tps62160-3v3", "tps7a2028-2v8"].includes(
        design.id,
      )
        ? ["simulation"]
        : []
      expect(viewIds(circuit)).toEqual([
        "schematic",
        "pcb",
        "3d",
        "bom",
        ...simulationViews,
      ])
      expect(
        viewIds(circuit.filter((element) => element.type !== "pcb_board")),
      ).toEqual(["schematic", "bom", ...simulationViews])
    })
  }
  test("requires a result belonging to an available simulation experiment", () => {
    expect(viewIds([])).toEqual([])
    expect(viewIds([experiment])).toEqual([])
    expect(viewIds([graph])).toEqual([])
    expect(
      viewIds([
        experiment,
        { ...graph, simulation_experiment_id: "another-experiment" },
      ]),
    ).toEqual([])
    expect(viewIds([experiment, graph])).toEqual(["simulation"])
  })
})
