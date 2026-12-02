import { powerDesigns } from "../scripts/lib/power-reference-designs"
import { describe, expect, test } from "bun:test"
import { type PowerRequirements } from "../src/lib/power-designer/catalog"
import {
  matchPowerDesigns,
  validatePowerRequirements,
} from "../src/lib/power-designer/match"
import { verifyPowerDesignConnections } from "../scripts/lib/verify-power-design-connections"
import type { AnyCircuitElement } from "circuit-json"

const requirements: PowerRequirements = {
  inputMinVolts: 10,
  inputMaxVolts: 14,
  outputVolts: 3.3,
  maxLoadAmps: 0.5,
}
const match = (requested: PowerRequirements) =>
  matchPowerDesigns({ designs: powerDesigns, requirements: requested }).map(
    (design) => design.id,
  )

describe("curated power selection", () => {
  test("matches the whole input window and returns all suitable designs in catalog order", () => {
    expect(match(requirements)).toEqual(["tps62160-3v3"])
    expect(
      match({ ...requirements, inputMinVolts: 3.7, inputMaxVolts: 4.2 }),
    ).toEqual(["tps62160-3v3", "tps63001-3v3"])
  })
  test("does not infer output variants or expand beyond an example's limits", () => {
    expect(match({ ...requirements, outputVolts: 12 })).toEqual([])
    expect(
      match({ ...requirements, inputMinVolts: 2, inputMaxVolts: 36 }),
    ).toEqual([])
    expect(match({ ...requirements, maxLoadAmps: 20 })).toEqual([])
  })
  for (const design of powerDesigns) {
    test(`${design.id}: includes exact bounds and excludes each exceeded bound`, () => {
      expect(match(design)).toContain(design.id)
      for (const outside of [
        { ...design, inputMinVolts: design.inputMinVolts - 0.001 },
        { ...design, inputMaxVolts: design.inputMaxVolts + 0.001 },
        { ...design, outputVolts: design.outputVolts + 0.001 },
        { ...design, maxLoadAmps: design.maxLoadAmps + 0.001 },
      ])
        expect(match(outside)).not.toContain(design.id)
    })
  }
  test("rejects invalid and reversed requests", () => {
    for (const invalid of [
      { ...requirements, inputMinVolts: 20 },
      { ...requirements, inputMinVolts: 0 },
      { ...requirements, inputMaxVolts: Number.POSITIVE_INFINITY },
      { ...requirements, outputVolts: Number.NaN },
      { ...requirements, maxLoadAmps: -1 },
    ]) {
      expect(validatePowerRequirements(invalid)).toBeTruthy()
      expect(match(invalid)).toEqual([])
    }
  })
})

describe("checked-in editable circuit artifacts", () => {
  for (const design of powerDesigns) {
    test(`${design.id}: source provenance, pin contracts and chip pads`, async () => {
      const directory = `public/power-designer/${design.id}`
      const source = await Bun.file(`${directory}/index.tsx`).text()
      const build = await Bun.file(`${directory}/build.json`).json()
      const circuitJson: AnyCircuitElement[] = await Bun.file(
        `${directory}/circuit.json`,
      ).json()
      const connections = await Bun.file(`${directory}/connections.json`).json()
      expect(build.sourceSha256).toBe(
        new Bun.CryptoHasher("sha256").update(source).digest("hex"),
      )
      expect(source).toContain("export default function PowerSupply")
      expect(source).toContain(design.sourceUrl)
      expect(
        circuitJson.some((element) => element.type.endsWith("_error")),
      ).toBe(false)
      expect(
        circuitJson.some((element) => element.type === "schematic_trace"),
      ).toBe(true)
      expect(() =>
        verifyPowerDesignConnections({ circuitJson, connections }),
      ).not.toThrow()
      const chip = circuitJson.find(
        (element) =>
          element.type === "source_component" && element.name === "U1",
      )
      if (chip?.type !== "source_component") throw new Error("Missing chip")
      const pcbChip = circuitJson.find(
        (element) =>
          element.type === "pcb_component" &&
          element.source_component_id === chip?.source_component_id,
      )
      if (pcbChip?.type !== "pcb_component")
        throw new Error("Missing chip footprint")
      const pads = circuitJson
        .filter((element) => element.type === "pcb_smtpad")
        .filter((pad) => pad.shape === "rect")
        .filter((pad) => pad.pcb_component_id === pcbChip.pcb_component_id)
      const chipPorts = circuitJson
        .filter((element) => element.type === "source_port")
        .filter((port) => port.source_component_id === chip.source_component_id)
      const landPatterns: Record<
        string,
        {
          width: number
          height: number
          rowCenter: number
          pitch: number
          exposed?: [number, number]
        }
      > = {
        "tps62160-3v3": {
          width: 0.5,
          height: 0.25,
          rowCenter: 0.95,
          pitch: 0.5,
          exposed: [0.9, 1.6],
        },
        "tps5430-5v": {
          width: 1.55,
          height: 0.6,
          rowCenter: 2.7,
          pitch: 1.27,
          exposed: [2.95, 4.9],
        },
        "tps61023-5v": {
          width: 0.67,
          height: 0.3,
          rowCenter: 0.74,
          pitch: 0.5,
        },
        "tps63001-3v3": {
          width: 0.6,
          height: 0.24,
          rowCenter: 1.4,
          pitch: 0.5,
          exposed: [1.65, 2.4],
        },
        "tps7a2028-2v8": {
          width: 1.1,
          height: 0.6,
          rowCenter: 1.3,
          pitch: 0.95,
        },
      }
      const pattern = landPatterns[design.id]
      const leadPads = pads.filter(
        (pad) => pad.type === "pcb_smtpad" && Math.abs(pad.x) > 0.01,
      )
      for (const pad of leadPads) {
        if (pad.type !== "pcb_smtpad") throw new Error("Expected pad")
        expect(pad.width).toBeCloseTo(pattern.width)
        expect(pad.height).toBeCloseTo(pattern.height)
        expect(Math.abs(pad.x)).toBeCloseTo(pattern.rowCenter)
      }
      const leftPads = leadPads.filter(
        (pad) => pad.type === "pcb_smtpad" && pad.x < 0,
      )
      if (
        leftPads[0]?.type !== "pcb_smtpad" ||
        leftPads[1]?.type !== "pcb_smtpad"
      )
        throw new Error("Missing left leads")
      expect(leftPads[0].y - leftPads[1].y).toBeCloseTo(pattern.pitch)
      if (pattern.exposed) {
        const thermalPad = pads.find(
          (pad) => pad.type === "pcb_smtpad" && pad.x === 0,
        )
        if (thermalPad?.type !== "pcb_smtpad")
          throw new Error("Missing thermal pad")
        expect(thermalPad.width).toBeCloseTo(pattern.exposed[0])
        expect(thermalPad.height).toBeCloseTo(pattern.exposed[1])
      }
      expect(pads).toHaveLength(chipPorts.length)
      for (const pad of pads) {
        if (pad.type !== "pcb_smtpad") throw new Error("Expected SMT pad")
        const pcbPort = circuitJson.find(
          (element) =>
            element.type === "pcb_port" &&
            element.pcb_port_id === pad.pcb_port_id,
        )
        expect(pcbPort?.type).toBe("pcb_port")
        if (pcbPort?.type !== "pcb_port") throw new Error("Pad has no port")
        const port = chipPorts.find(
          (element) => element.source_port_id === pcbPort.source_port_id,
        )
        expect(port?.pin_number).toBe(
          Number(pad.port_hints?.[0]?.replace("pin", "")),
        )
      }
      const svg = await Bun.file(`${directory}/schematic.svg`).text()
      expect(svg).toContain("<svg")
      expect(svg).toContain(design.chip)
    })
  }
  test("the connectivity audit detects a short in rendered output", async () => {
    const directory = "public/power-designer/tps61023-5v"
    const circuitJson: AnyCircuitElement[] = await Bun.file(
      `${directory}/circuit.json`,
    ).json()
    const connections = await Bun.file(`${directory}/connections.json`).json()
    const inputNet = circuitJson.find(
      (element) => element.type === "source_net" && element.name === "VIN",
    )
    const outputNet = circuitJson.find(
      (element) => element.type === "source_net" && element.name === "VOUT",
    )
    if (inputNet?.type !== "source_net" || outputNet?.type !== "source_net")
      throw new Error("Missing supply nets")
    outputNet.subcircuit_connectivity_map_key =
      inputNet.subcircuit_connectivity_map_key
    expect(() =>
      verifyPowerDesignConnections({ circuitJson, connections }),
    ).toThrow()
  })
})
