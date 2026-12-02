export type PowerRequirements = {
  inputMinVolts: number
  inputMaxVolts: number
  outputVolts: number
  maxLoadAmps: number
}

export type PowerDesign = PowerRequirements & {
  id: string
  chip: string
  datasheetUrl: string
  sourceUrl: string
}

// Limits describe these fixed circuits, not the ICs' absolute maximum ratings.
// Keep the source review in docs/power-designer.md in sync with this catalog.
export const powerDesigns: PowerDesign[] = [
  {
    id: "tps62160-3v3",
    chip: "TPS62160",
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/tps62160.pdf",
    inputMinVolts: 3.7,
    inputMaxVolts: 17,
    outputVolts: 3.3,
    maxLoadAmps: 1,
    sourceUrl: "https://www.ti.com/lit/pdf/slvu483",
  },
  {
    id: "tps5430-5v",
    chip: "TPS5430",
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/tps5430.pdf",
    inputMinVolts: 10,
    inputMaxVolts: 35,
    outputVolts: 5,
    maxLoadAmps: 3,
    sourceUrl: "https://www.ti.com/lit/pdf/slvu157",
  },
  {
    id: "tps61023-5v",
    chip: "TPS61023",
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/tps61023.pdf",
    inputMinVolts: 2.7,
    inputMaxVolts: 4.35,
    outputVolts: 5,
    maxLoadAmps: 1.5,
    sourceUrl: "https://www.ti.com/lit/ds/symlink/tps61023.pdf",
  },
  {
    id: "tps63001-3v3",
    chip: "TPS63001",
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/tps63001.pdf",
    inputMinVolts: 2.5,
    inputMaxVolts: 4.2,
    outputVolts: 3.3,
    maxLoadAmps: 0.5,
    sourceUrl: "https://www.ti.com/lit/ds/symlink/tps63001.pdf",
  },
  {
    id: "tps7a2028-2v8",
    chip: "TPS7A20",
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/tps7a20.pdf",
    inputMinVolts: 3.1,
    inputMaxVolts: 3.6,
    outputVolts: 2.8,
    maxLoadAmps: 0.2,
    sourceUrl: "https://www.ti.com/lit/ds/symlink/tps7a20.pdf",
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
