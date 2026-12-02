import type { AnyCircuitElement } from "circuit-json"

// Model presence is necessary, but does not establish convergence or electrical validity.
export function requireRegulatorModel(circuitJson: AnyCircuitElement[]) {
  const regulator = circuitJson.find(
    (element) => element.type === "source_component" && element.name === "U1",
  )
  if (regulator?.type !== "source_component")
    throw new Error("Cannot validate supply simulation: U1 is missing")
  const model = circuitJson.find(
    (element) =>
      element.type === "simulation_spice_subcircuit" &&
      element.source_component_id === regulator.source_component_id,
  )
  if (
    model?.type !== "simulation_spice_subcircuit" ||
    !/^\s*\.subckt\s+/im.test(model.subcircuit_source) ||
    !Object.keys(model.spice_pin_to_source_port_map).length
  )
    throw new Error(
      "Cannot validate supply simulation: U1 has no mapped SPICE subcircuit",
    )
  return model
}
