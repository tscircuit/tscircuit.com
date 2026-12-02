import { expect, test } from "bun:test"
import { runAllChecks } from "@tscircuit/checks"
import type { AnyCircuitElement } from "circuit-json"
import { powerDesigns } from "../scripts/lib/power-reference-designs"
import { verifyPowerDesignModels } from "../scripts/lib/verify-power-design-models"
import { verifyPowerDesignComponents } from "../scripts/lib/verify-power-design-components"

for (const design of powerDesigns) {
  test(`${design.id}: complete reviewed BOM and released electrical/PCB checks`, async () => {
    const directory = `public/power-designer/${design.id}`
    const circuitJson: AnyCircuitElement[] = await Bun.file(
      `${directory}/circuit.json`,
    ).json()
    const connections = await Bun.file(`${directory}/connections.json`).json()
    const build = await Bun.file(`${directory}/build.json`).json()
    expect(
      verifyPowerDesignComponents({
        circuitJson,
        design,
        connections,
      }),
    ).toBe(build.componentsChecked)
    expect(await runAllChecks(circuitJson)).toEqual([])
    expect(build.drcIssueCount).toBe(0)
    expect(verifyPowerDesignModels(circuitJson)).toBe(build.modelsChecked)
    expect(build.modelsChecked).toBeGreaterThan(0)
  })
}

test("BOM audit rejects a capacitor with the right part number but the wrong capacitance or voltage rating", async () => {
  const design = powerDesigns[0]
  const directory = `public/power-designer/${design.id}`
  const circuitJson: AnyCircuitElement[] = await Bun.file(
    `${directory}/circuit.json`,
  ).json()
  const connections = await Bun.file(`${directory}/connections.json`).json()
  const capacitor = circuitJson.find(
    (element) => element.type === "source_component" && element.name === "C1",
  )
  if (
    capacitor?.type !== "source_component" ||
    capacitor.ftype !== "simple_capacitor"
  )
    throw new Error("Missing input capacitor")
  capacitor.capacitance = 1e-9
  expect(() =>
    verifyPowerDesignComponents({
      circuitJson,
      design,
      connections,
    }),
  ).toThrow("capacitance or rating")
  capacitor.capacitance = 10e-6
  capacitor.max_voltage_rating = 6.3
  expect(() =>
    verifyPowerDesignComponents({
      circuitJson,
      design,
      connections,
    }),
  ).toThrow("capacitance or rating")
})

test("BOM audit rejects an unknown replacement and input voltage beyond the selected capacitor rating", async () => {
  const design = powerDesigns[0]
  const directory = `public/power-designer/${design.id}`
  const circuitJson: AnyCircuitElement[] = await Bun.file(
    `${directory}/circuit.json`,
  ).json()
  const connections = await Bun.file(`${directory}/connections.json`).json()
  expect(() =>
    verifyPowerDesignComponents({
      circuitJson,
      design: { ...design, inputMaxVolts: 30 },
      connections,
    }),
  ).toThrow("voltage rating")
  const chip = circuitJson.find(
    (element) => element.type === "source_component" && element.name === "U1",
  )
  if (chip?.type !== "source_component") throw new Error("Missing regulator")
  chip.manufacturer_part_number = "TPS63001DRCR"
  expect(() =>
    verifyPowerDesignComponents({ circuitJson, design, connections }),
  ).toThrow("unreviewed manufacturer")
  chip.manufacturer_part_number = "UNREVIEWED-REPLACEMENT"
  expect(() =>
    verifyPowerDesignComponents({
      circuitJson,
      design,
      connections,
    }),
  ).toThrow("unreviewed manufacturer")
})

test("body audit rejects a cube operation with rectangular dimensions before it reaches the viewer", async () => {
  const circuitJson: AnyCircuitElement[] = await Bun.file(
    "public/power-designer/tps62160-3v3/circuit.json",
  ).json()
  const model = circuitJson.find(
    (element) => element.type === "cad_component" && element.model_jscad,
  )
  if (model?.type !== "cad_component") throw new Error("Missing body model")
  model.model_jscad = {
    type: "colorize",
    color: [0.1, 0.1, 0.1],
    shape: { type: "cube", size: [2, 2, 0.8], center: [0, 0, 0.4] },
  }
  expect(() => verifyPowerDesignModels(circuitJson)).toThrow()
})
