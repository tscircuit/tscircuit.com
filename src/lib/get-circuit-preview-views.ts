import type { AnyCircuitElement, SimulationAnalysisResult } from "circuit-json"

const resultTypes: SimulationAnalysisResult["type"][] = [
  "simulation_transient_voltage_graph",
  "simulation_transient_current_graph",
  "simulation_dc_sweep_voltage_graph",
  "simulation_dc_sweep_current_graph",
  "simulation_ac_sweep_voltage_graph",
  "simulation_ac_sweep_current_graph",
  "simulation_dc_operating_point_voltage",
  "simulation_dc_operating_point_current",
]

export function getCircuitPreviewViews(circuitJson: AnyCircuitElement[]) {
  const hasBoard = circuitJson.some((element) => element.type === "pcb_board")
  const experiments = new Set(
    circuitJson
      .filter((element) => element.type === "simulation_experiment")
      .map((element) => element.simulation_experiment_id),
  )
  return [
    {
      id: "schematic",
      label: "Schematic",
      available: circuitJson.some(
        (element) => element.type === "schematic_component",
      ),
    },
    {
      id: "pcb",
      label: "PCB",
      available:
        hasBoard &&
        circuitJson.some((element) => element.type === "pcb_component"),
    },
    {
      id: "3d",
      label: "3D",
      available:
        hasBoard &&
        circuitJson.some((element) => element.type === "cad_component"),
    },
    {
      id: "bom",
      label: "BOM",
      available: circuitJson.some(
        (element) => element.type === "source_component",
      ),
    },
    {
      id: "simulation",
      label: "Simulation",
      available: circuitJson.some(
        (element) =>
          resultTypes.some((type) => type === element.type) &&
          "simulation_experiment_id" in element &&
          typeof element.simulation_experiment_id === "string" &&
          experiments.has(element.simulation_experiment_id),
      ),
    },
  ].filter((view) => view.available)
}
