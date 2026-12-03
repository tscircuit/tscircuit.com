import { describe, expect, test } from "bun:test"
import { gunzipSync } from "node:zlib"
import { parsePowerReferenceCatalog } from "../src/lib/power-designer/reference-catalog"
import {
  parsePreviewParameterManifest,
  parameterStateKey,
} from "../src/lib/package-preview-parameters"
import { powerReferenceBuildSnapshotSchema } from "../scripts/lib/power-reference-build-snapshot"
import { matchPowerDesigns } from "../src/lib/power-designer/match"
import type { AnyCircuitElement } from "circuit-json"

const packages = parsePowerReferenceCatalog(
  await Bun.file("public/power-designer/catalog.json").json(),
)
const designs = packages.flatMap((pkg) =>
  pkg.configurations.map((configuration) => ({ ...pkg, ...configuration })),
)

test("matches the built configurations, including their individual electrical limits", () => {
  expect(packages).toHaveLength(5)
  expect(designs).toHaveLength(8)
  expect(
    matchPowerDesigns({
      designs,
      requirements: {
        inputMinVolts: 10,
        inputMaxVolts: 14,
        outputVolts: 3.3,
        maxLoadAmps: 0.5,
      },
    }).map((design) => design.chip),
  ).toEqual(["TPS62160", "TPS5430"])
  for (const design of designs) {
    expect(matchPowerDesigns({ designs, requirements: design })).toContain(
      design,
    )
    expect(
      matchPowerDesigns({
        designs: [design],
        requirements: { ...design, inputMaxVolts: design.inputMaxVolts + 0.01 },
      }),
    ).toEqual([])
    expect(
      matchPowerDesigns({
        designs: [design],
        requirements: { ...design, maxLoadAmps: design.maxLoadAmps + 0.01 },
      }),
    ).toEqual([])
  }
  expect(
    matchPowerDesigns({
      designs,
      requirements: {
        inputMinVolts: 3,
        inputMaxVolts: 12,
        outputVolts: 2.5,
        maxLoadAmps: 1,
      },
    }),
  ).toEqual([])
})

for (const pkg of packages)
  describe(pkg.chip, () => {
    test("uses the shared manifest contract and keeps source, BOM and simulation bound to each variant", async () => {
      const root = `public${pkg.rootUrl}`
      const release = await Bun.file(`${root}/release.json`).json()
      const snapshot = powerReferenceBuildSnapshotSchema.parse(release)
      expect(
        new Bun.CryptoHasher("sha256")
          .update(JSON.stringify(release.artifactSha256))
          .digest("hex"),
      ).toBe(snapshot.releaseId)
      for (const file of snapshot.files) {
        const bytes = await Bun.file(`${root}/${file.file_path}`).bytes()
        expect(new Bun.CryptoHasher("sha256").update(bytes).digest("hex")).toBe(
          release.artifactSha256[file.file_path],
        )
      }
      expect(snapshot.releaseId).toBe(pkg.releaseId)
      const manifest = parsePreviewParameterManifest({
        manifest: snapshot.manifest,
        files: snapshot.files,
      })
      const bundle: Record<string, AnyCircuitElement[]> = JSON.parse(
        gunzipSync(
          await Bun.file(`${root}/${manifest.bundlePath}`).bytes(),
        ).toString(),
      )
      for (const configuration of pkg.configurations) {
        const variant = manifest.variants.find(
          (variant) =>
            variant.circuitJsonPath === configuration.circuitJsonPath,
        )!
        expect(parameterStateKey(variant.values)).toBe(
          parameterStateKey(configuration.values),
        )
        const circuit = bundle[configuration.circuitJsonPath]
        expect(
          circuit.filter(
            (element) =>
              element.type === "schematic_element_outside_sheet_warning" ||
              element.type === "schematic_component_overlap_warning",
          ),
        ).toEqual([])
        expect(circuit).toEqual(
          await Bun.file(`${root}/${configuration.circuitJsonPath}`).json(),
        )
        const source = await Bun.file(
          `${root}/${snapshot.sources[configuration.circuitJsonPath]}`,
        ).text()
        const build = await Bun.file(
          `${root}/${configuration.circuitJsonPath.replace("circuit.json", "build.json")}`,
        ).json()
        expect(build.sourceSha256).toBe(
          new Bun.CryptoHasher("sha256").update(source).digest("hex"),
        )
        expect(build.drcIssueCount).toBe(0)
        expect(build.componentsChecked).toBeGreaterThan(0)
        if (configuration.values.outputVoltage !== undefined)
          expect(source).toContain(
            `return <PowerSupply outputVoltage={${configuration.outputVolts}} />`,
          )
        const hasSimulation = circuit.some(
          (element) => element.type === "simulation_transient_voltage_graph",
        )
        expect(hasSimulation).toBe(
          pkg.chip === "TPS62160" || pkg.chip === "TPS7A20",
        )
        if (hasSimulation) {
          expect(build.simulation.configurationValues).toEqual(
            configuration.values,
          )
          const output = circuit.find(
            (element) =>
              element.type === "simulation_transient_voltage_graph" &&
              element.name === "VOUT",
          )!
          if (output.type !== "simulation_transient_voltage_graph")
            throw new Error("Missing output graph")
          const tail = output.voltage_levels.slice(-100)
          const mean = tail.reduce((sum, value) => sum + value, 0) / tail.length
          expect(Math.abs(mean / configuration.outputVolts - 1)).toBeLessThan(
            0.03,
          )
        } else {
          expect(build.simulation).toBeUndefined()
        }
        const glb = new DataView(
          await Bun.file(`${root}/${variant.glbPath}`).arrayBuffer(),
        )
        expect(glb.getUint32(0, true)).toBe(0x46546c67)
        const resistors = circuit.filter(
          (element) =>
            element.type === "source_component" &&
            element.ftype === "simple_resistor",
        )
        const resistance = (name: string) => {
          const resistor = resistors.find((element) => element.name === name)
          if (
            resistor?.type !== "source_component" ||
            resistor.ftype !== "simple_resistor"
          )
            throw new Error("Missing feedback resistor")
          return resistor.resistance
        }
        if (["TPS62160", "TPS5430", "TPS61023"].includes(pkg.chip)) {
          const reference =
            pkg.chip === "TPS62160" ? 0.8 : pkg.chip === "TPS5430" ? 1.221 : 0.6
          expect(
            Math.abs(
              (reference * (1 + resistance("R1") / resistance("R2"))) /
                configuration.outputVolts -
                1,
            ),
          ).toBeLessThan(0.01)
        }
      }
    })
  })
