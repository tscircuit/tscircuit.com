export type PowerRequirements = {
  inputMinVolts: number
  inputMaxVolts: number
  outputVolts: number
  maxLoadAmps: number
}

export type PowerDesign = PowerRequirements & {
  id: string
  chip: string
  title: string
  topology: string
  sourceUrl: string
  sourceSection: string
  scopeNote: string
  circuitNote: string
}

// Limits describe these fixed circuits, not the ICs' absolute maximum ratings.
// Keep the source review in docs/power-designer.md in sync with this catalog.
export const powerDesigns: PowerDesign[] = [
  {
    id: "tps62160-3v3",
    chip: "TPS62160",
    title: "3.3 V point-of-load buck",
    topology: "Synchronous buck",
    inputMinVolts: 3.7,
    inputMaxVolts: 17,
    outputVolts: 3.3,
    maxLoadAmps: 1,
    sourceUrl: "https://www.ti.com/lit/pdf/slvu483",
    sourceSection: "SLVU483A §1.1, Table 1-1 and Figure 5-1",
    scopeNote:
      "TI's TPS62160EVM-627 full-performance envelope, specified at 25°C ambient.",
    circuitNote:
      "2.2 µH output inductor, 10 µF input, 22 µF output, 68 µF input bulk, 1.21 MΩ / 383 kΩ feedback and 100 kΩ power-good pull-up. Enable tied high; EVM connectors omitted.",
  },
  {
    id: "tps5430-5v",
    chip: "TPS5430",
    title: "5 V wide-input buck",
    topology: "Asynchronous buck",
    inputMinVolts: 10,
    inputMaxVolts: 35,
    outputVolts: 5,
    maxLoadAmps: 3,
    sourceUrl: "https://www.ti.com/lit/pdf/slvu157",
    sourceSection: "SLVU157A Tables 1-1, 1-2 and Figure 4-1",
    scopeNote:
      "TI's TPS5430EVM-173 rated input and output envelope. The EVM's thermal layout is required for its rated load.",
    circuitNote:
      "22 µH inductor, B340A catch diode, two 4.7 µF inputs, 220 µF output, 10 nF bootstrap and 10 kΩ / 3.24 kΩ feedback. Enable floats as permitted by TI; test points, jumper and 0 Ω sense link omitted (sense link replaced with a net).",
  },
  {
    id: "tps61023-5v",
    chip: "TPS61023",
    title: "Li-ion to 5 V boost",
    topology: "Synchronous boost",
    inputMinVolts: 2.7,
    inputMaxVolts: 4.35,
    outputVolts: 5,
    maxLoadAmps: 1.5,
    sourceUrl: "https://www.ti.com/lit/ds/symlink/tps61023.pdf",
    sourceSection: "SLVSF14B Figure 8-1 and Table 8-1",
    scopeNote:
      "The Li-ion application example's design requirements, including its startup input range.",
    circuitNote:
      "1 µH input-to-switch inductor, 10 µF input, two 22 µF outputs and 732 kΩ / 100 kΩ feedback. Enable tied to input.",
  },
  {
    id: "tps63001-3v3",
    chip: "TPS63001",
    title: "Battery to 3.3 V buck-boost",
    topology: "Synchronous buck-boost",
    inputMinVolts: 2.5,
    inputMaxVolts: 4.2,
    outputVolts: 3.3,
    maxLoadAmps: 0.5,
    sourceUrl: "https://www.ti.com/lit/ds/symlink/tps63001.pdf",
    sourceSection: "SLVS520C p.1, §8.2 Table 1 and Figures 4, 6, 9–10",
    scopeNote:
      "Conservative subset of TI's fixed 3.3 V application: 2.5–4.2 V and 500 mA, within the documented 2.4 V and 4.2 V application curves. Not the 1.8 A switch-current rating.",
    circuitNote:
      "2.2 µH between L1/L2, 10 µF input, two 10 µF outputs, 100 Ω / 100 nF VINA filter, FB connected directly to output, power-save enabled and enable tied high.",
  },
  {
    id: "tps7a2028-2v8",
    chip: "TPS7A20",
    title: "2.8 V low-noise LDO",
    topology: "Linear regulator",
    inputMinVolts: 3.1,
    inputMaxVolts: 3.6,
    outputVolts: 2.8,
    maxLoadAmps: 0.2,
    sourceUrl: "https://www.ti.com/lit/ds/symlink/tps7a20.pdf",
    sourceSection: "SBVS338H Figure 7-4 and Table 7-1",
    scopeNote:
      "TI's 2.8 V / 200 mA design example (maximum ambient 85°C), using the DBV pinout. Thermal performance depends on the final board.",
    circuitNote:
      "TPS7A2028 fixed-output regulator with 1 µF input and output capacitors. Enable tied high; pin 4 is NC.",
  },
]

export function getPowerDesignArtifactPaths(id: string) {
  const root = `/power-designer/${id}`
  return {
    source: `${root}/index.tsx`,
    circuit: `${root}/circuit.json`,
    schematic: `${root}/schematic.svg`,
  }
}
