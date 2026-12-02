import type {
  PowerDesign,
  PowerRequirements,
} from "../../src/lib/power-designer/catalog"

// Package-author metadata. The application reads generated release metadata,
// rather than maintaining a second copy of these electrical choices.
export function getPowerReferenceConfigurations(
  design: PowerDesign,
): (PowerRequirements & { values: Record<string, number> })[] {
  const defaults = {
    inputMinVolts: design.inputMinVolts,
    inputMaxVolts: design.inputMaxVolts,
    outputVolts: design.outputVolts,
    maxLoadAmps: design.maxLoadAmps,
  }
  switch (design.chip) {
    case "TPS62160":
      return [
        { ...defaults, outputVolts: 1.8, values: { outputVoltage: 1.8 } },
        { ...defaults, values: { outputVoltage: 3.3 } },
      ]
    case "TPS5430":
      // SLVU157A Table 1-3: 5.90 kΩ. At 24 V, nominal on-time
      // is 275 ns (>200 ns); this subset retains the EVM LC network.
      return [
        {
          ...defaults,
          inputMaxVolts: 24,
          outputVolts: 3.3,
          maxLoadAmps: 2,
          values: { outputVoltage: 3.3 },
        },
        { ...defaults, values: { outputVoltage: 5 } },
      ]
    case "TPS61023":
      // SLVSF14B Figure 6-2 and feedback equation. Stay below VOUT
      // at every input and retain a conservative 1 A output limit.
      return [
        {
          ...defaults,
          inputMaxVolts: 3.3,
          outputVolts: 3.6,
          maxLoadAmps: 1,
          values: { outputVoltage: 3.6 },
        },
        { ...defaults, values: { outputVoltage: 5 } },
      ]
    default:
      return [{ ...defaults, values: {} }]
  }
}
