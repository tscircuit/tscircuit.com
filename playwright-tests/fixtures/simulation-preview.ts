import type { AnyCircuitElement } from "circuit-json"

// Viewer regression data only. These are not simulation results for a demo supply.
export const simulationPreview: AnyCircuitElement[] = [
  {
    type: "simulation_experiment",
    simulation_experiment_id: "viewer-test",
    name: "Viewer regression fixture",
    experiment_type: "spice_transient_analysis",
  },
  {
    type: "simulation_transient_voltage_graph",
    simulation_transient_voltage_graph_id: "viewer-test-graph",
    simulation_experiment_id: "viewer-test",
    timestamps_ms: [0, 1, 2],
    voltage_levels: [0, 1, 0],
    time_per_step: 1,
    start_time_ms: 0,
    end_time_ms: 2,
    name: "Viewer test waveform",
  },
]
