import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { validatePowerDesignSimulation } from "../scripts/lib/power-design-simulation-artifact"
import { transientCompleted } from "../scripts/power-designer-simulations/transient-completion"

const acceptedIds = ["tps62160-3v3", "tps7a2028-2v8"]
for (const id of [
  ...acceptedIds,
  "tps5430-5v",
  "tps61023-5v",
  "tps63001-3v3",
]) {
  test(`${id}: publishes simulation results only when approved`, async () => {
    const directory = `public/power-designer/${id}`
    const circuit: AnyCircuitElement[] = await Bun.file(
      `${directory}/circuit.json`,
    ).json()
    const records = circuit.filter((element) =>
      element.type.startsWith("simulation_"),
    )
    if (!acceptedIds.includes(id)) {
      expect(records).toHaveLength(0)
      expect(await Bun.file(`${directory}/simulation.json`).exists()).toBe(
        false,
      )
      return
    }
    const source = await Bun.file(`${directory}/index.tsx`).text()
    const artifactText = await Bun.file(`${directory}/simulation.json`).text()
    const artifact = validatePowerDesignSimulation({
      artifact: JSON.parse(artifactText),
      source,
      designId: id,
    })
    expect(records).toEqual(artifact.records)
    expect(artifactText).not.toMatch(
      /\.SUBCKT|subcircuit_source|simulation_spice_subcircuit/i,
    )
    const build = await Bun.file(`${directory}/build.json`).json()
    expect(build.simulation.artifactSha256).toBe(
      new Bun.CryptoHasher("sha256").update(artifactText).digest("hex"),
    )
    expect(artifact.comparison.tailMeanVolts).toBeGreaterThan(
      id === "tps62160-3v3" ? 3.227 : 2.758,
    )
    expect(artifact.comparison.tailMeanVolts).toBeLessThan(
      id === "tps62160-3v3" ? 3.427 : 2.842,
    )
    const experiment = artifact.records.find(
      (record) => record.type === "simulation_experiment",
    )
    expect(experiment?.name).toContain(
      id === "tps62160-3v3" ? "ideal passives" : "family model",
    )
  })
}

test("rejects stale sources, aborted runs and invalid display samples", async () => {
  const id = acceptedIds[0]
  const source = await Bun.file(`public/power-designer/${id}/index.tsx`).text()
  const original = await Bun.file(
    `public/power-designer/${id}/simulation.json`,
  ).json()
  expect(() =>
    validatePowerDesignSimulation({
      artifact: original,
      source: source + "\n",
      designId: id,
    }),
  ).toThrow("stale")
  const incomplete = structuredClone(original)
  incomplete.completion.rawEndSeconds = 0.0001431
  expect(() =>
    validatePowerDesignSimulation({
      artifact: incomplete,
      source,
      designId: id,
    }),
  ).toThrow("did not complete")
  const invalid = structuredClone(original)
  invalid.records[1].timestamps_ms[1] = invalid.records[1].timestamps_ms[0]
  expect(() =>
    validatePowerDesignSimulation({ artifact: invalid, source, designId: id }),
  ).toThrow("invalid")
  const vendorSource = structuredClone(original)
  vendorSource.records.push({
    type: "simulation_spice_subcircuit",
    subcircuit_source: ".SUBCKT VENDOR A B",
  })
  expect(() =>
    validatePowerDesignSimulation({
      artifact: vendorSource,
      source,
      designId: id,
    }),
  ).toThrow()
  const embeddedVendorSource = structuredClone(original)
  embeddedVendorSource.records[1].subcircuit_source = ".SUBCKT VENDOR A B"
  expect(() =>
    validatePowerDesignSimulation({
      artifact: embeddedVendorSource,
      source,
      designId: id,
    }),
  ).toThrow()
})

test("does not accept resampled end times or aborted solver output as completion", () => {
  expect(
    transientCompleted({
      rawEndSeconds: 0.0001431,
      requestedEndSeconds: 0.005,
      errors: [],
    }),
  ).toBe(false)
  expect(
    transientCompleted({
      rawEndSeconds: 0.005,
      requestedEndSeconds: 0.005,
      errors: ["run simulation(s) aborted"],
    }),
  ).toBe(false)
  expect(
    transientCompleted({
      rawEndSeconds: 0.005,
      requestedEndSeconds: 0.005,
      errors: ["Note: Dynamic gmin stepping completed"],
    }),
  ).toBe(true)
})

test("the 1.8 V buck result is completed, source-bound and cannot be attached to the 3.3 V configuration", async () => {
  const designId = "tps62160-3v3"
  const source = await Bun.file(
    `public/power-designer/${designId}/index.tsx`,
  ).text()
  const original = await Bun.file(
    `public/power-designer/${designId}/simulations/tps62160-1v8.json`,
  ).json()
  const artifact = validatePowerDesignSimulation({
    artifact: original,
    source,
    designId,
    configurationValues: { outputVoltage: 1.8 },
  })
  expect(artifact.model.scope).toBe("exact-part")
  expect(artifact.completion.rawSampleCount).toBeGreaterThan(100000)
  expect(
    Math.abs(
      artifact.comparison.tailMeanVolts / artifact.comparison.expectedVolts - 1,
    ),
  ).toBeLessThan(0.01)
  expect(artifact.comparison.tailMeanVolts).toBeGreaterThan(1.76)
  expect(artifact.comparison.tailMeanVolts).toBeLessThan(1.84)
  expect(() =>
    validatePowerDesignSimulation({
      artifact: original,
      source,
      designId,
      configurationValues: { outputVoltage: 3.3 },
    }),
  ).toThrow("different configuration")
  expect(() =>
    validatePowerDesignSimulation({
      artifact: original,
      source: source + "\n",
      designId,
      configurationValues: { outputVoltage: 1.8 },
    }),
  ).toThrow("stale")
})
