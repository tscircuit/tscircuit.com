import type { AnyCircuitElement } from "circuit-json"
import type { PowerDesign } from "../../src/lib/power-designer/catalog"
import { powerComponentReviews } from "./power-component-reviews"

export function verifyPowerDesignComponents({
  circuitJson,
  design,
  connections,
}: {
  circuitJson: AnyCircuitElement[]
  design: PowerDesign
  connections: Record<string, string>
}) {
  const components = circuitJson.filter(
    (element) => element.type === "source_component",
  )
  for (const component of components) {
    const part = powerComponentReviews[component.manufacturer_part_number ?? ""]
    if (
      !part ||
      part.ftype !== component.ftype ||
      (part.designId && part.designId !== design.id)
    )
      throw new Error(
        `${component.name}: missing or unreviewed manufacturer part number`,
      )
    if (part.capacitance !== undefined) {
      if (
        component.ftype !== "simple_capacitor" ||
        component.capacitance !== part.capacitance ||
        component.max_voltage_rating !== part.maxVoltageRating
      )
        throw new Error(
          `${component.name}: capacitance or rating disagrees with its manufacturer part`,
        )
      const terminals = [
        connections[`${component.name}.pin1`],
        connections[`${component.name}.pin2`],
      ]
      // BOOT-SW is a floating bootstrap capacitor, not a capacitor to ground.
      const stressVolts = terminals.includes("BOOT")
        ? 6
        : terminals.some((net) => net === "VIN" || net === "VINA")
          ? design.inputMaxVolts
          : design.outputVolts
      if (
        !component.max_voltage_rating ||
        component.max_voltage_rating < stressVolts
      )
        throw new Error(
          `${component.name}: voltage rating is below its circuit voltage`,
        )
    }
    if (
      part.resistance !== undefined &&
      (component.ftype !== "simple_resistor" ||
        component.resistance !== part.resistance)
    )
      throw new Error(
        `${component.name}: resistance disagrees with its manufacturer part`,
      )
    if (
      part.inductance !== undefined &&
      (component.ftype !== "simple_inductor" ||
        // This released core emits unit strings despite Circuit JSON's numeric type.
        String(component.inductance) !== part.inductance ||
        component.max_current_rating !== part.maxCurrentRating)
    )
      throw new Error(
        `${component.name}: inductance or current rating disagrees with its manufacturer part`,
      )
    if (
      part.maxCurrentRating !== undefined &&
      part.maxCurrentRating < design.maxLoadAmps
    )
      throw new Error(
        `${component.name}: rated RMS current is below output current`,
      )
  }
  return components.length
}
