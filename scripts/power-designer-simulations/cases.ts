import type { PowerDesignSimulationArtifact } from "../lib/power-design-simulation-artifact"

type AcceptedSimulationCase = {
  id: string
  designId?: string
  configurationValues: Record<string, number>
  inputVolts: number
  loadOhms: number
  durationMs: number
  expectedVolts: number
  initialState: "operating-point" | "uic"
  method: "gear" | "trap"
  solverOptions: string
  name: string
  modelPath: string
  model: PowerDesignSimulationArtifact["model"]
}

const buck: AcceptedSimulationCase = {
  id: "tps62160-3v3",
  configurationValues: { outputVoltage: 3.3 },
  inputVolts: 12,
  loadOhms: 6.6,
  durationMs: 1,
  expectedVolts: 0.8 * (1 + 1210 / 383),
  initialState: "operating-point" as const,
  method: "gear" as const,
  solverOptions:
    ".options reltol=0.01 abstol=10p vntol=10u itl1=1000 itl2=1000 itl4=1000",
  name: "TPS62160 nominal · 12 V / 6.6 Ω · ideal passives",
  modelPath: "slvm428b/TPS62160_PSPICE_TRANS/TPS62160_TRANS.lib",
  model: {
    packageUrl: "https://www.ti.com/lit/zip/SLVM428B",
    sha256: "1b8d8b1883d445100823e3bbf9373b1f72035bc294cb9f612e7baff1117b4391",
    subcircuit: "TPS62160_TRANS",
    scope: "exact-part" as const,
    description:
      "TI Final 1.10 transient model; one nominal test with ideal passives. Full input/load envelope, tolerances, layout and hardware remain unverified.",
    pinMapping: {
      VIN: "pin2",
      EN: "pin3",
      AGND: "pin4",
      PGND: "pin1",
      ETPAD: "pin9",
      PG: "pin8",
      FB: "pin5",
      VOS: "pin6",
      SW: "pin7",
    },
  },
}

export const acceptedSimulationCases: AcceptedSimulationCase[] = [
  buck,
  {
    ...buck,
    id: "tps62160-1v8",
    designId: "tps62160-3v3",
    configurationValues: { outputVoltage: 1.8 },
    loadOhms: 3.6,
    expectedVolts: 0.8 * (1 + 475 / 383),
    name: "TPS62160 1.8 V · 12 V / 3.6 Ω · ideal passives",
  },
  {
    id: "tps7a2028-2v8",
    configurationValues: {},
    inputVolts: 3.3,
    loadOhms: 14,
    durationMs: 5,
    expectedVolts: 2.8,
    initialState: "uic" as const,
    method: "trap" as const,
    solverOptions: "",
    name: "TPS7A20 family model · 2.8 V setting · 3.3 V / 14 Ω",
    modelPath: "sbvm961/tps7a20-adj_trans.lib",
    model: {
      packageUrl: "https://www.ti.com/lit/zip/SBVM961",
      sha256:
        "154acfdd2199ac44259908b90b07d15bc7e535a45c8c51d1413894c900718b69",
      subcircuit: "TPS7A20_ADJ_TRANS",
      scope: "family-model" as const,
      description:
        "TI parameterized family model set to 2.8 V; not an exact TPS7A2028 silicon model. Temperature and ground/quiescent current are not modeled.",
      parameters: ".param V_out=2.8",
      pinMapping: {
        VIN: "pin1",
        GND: "pin2",
        EN: "pin3",
        N_C: "pin4",
        VOUT: "pin5",
      },
    },
  },
]
