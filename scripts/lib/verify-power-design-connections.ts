import type { AnyCircuitElement } from "circuit-json"

// Numeric pin contracts were reviewed against the official schematic and pin tables.
// Compare the renderer's resolved connectivity, not only the input trace strings.
export function verifyPowerDesignConnections({
  circuitJson,
  connections,
}: { circuitJson: AnyCircuitElement[]; connections: Record<string, string> }) {
  const ports = circuitJson.filter((element) => element.type === "source_port")
  const components = circuitJson.filter(
    (element) => element.type === "source_component",
  )
  const nets = circuitJson.filter((element) => element.type === "source_net")
  for (const [terminal, expectedNet] of Object.entries(connections)) {
    const [name, hint] = terminal.split(".")
    const component = components.find((element) => element.name === name)
    const port = ports.find(
      (element) =>
        element.source_component_id === component?.source_component_id &&
        element.port_hints?.includes(hint),
    )
    const net = nets.find((element) => element.name === expectedNet)
    if (
      !port ||
      !net ||
      !port.subcircuit_connectivity_map_key ||
      port.subcircuit_connectivity_map_key !==
        net.subcircuit_connectivity_map_key
    )
      throw new Error(`${terminal} must connect to ${expectedNet}`)
  }
  const keys = nets.map((net) => net.subcircuit_connectivity_map_key)
  if (new Set(keys).size !== keys.length)
    throw new Error("Distinct named nets are shorted together")
  for (const port of ports) {
    const name = components.find(
      (component) => component.source_component_id === port.source_component_id,
    )?.name
    const expected = Object.keys(connections).some(
      (terminal) =>
        terminal.startsWith(`${name}.`) &&
        port.port_hints?.includes(terminal.split(".")[1]),
    )
    if (!expected && port.subcircuit_connectivity_map_key)
      throw new Error(`Unexpected connected port: ${name}.${port.name}`)
  }
}
