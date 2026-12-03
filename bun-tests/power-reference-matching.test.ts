import { expect, test } from "bun:test"
import {
  findMatchingPowerConfiguration,
  matchPowerReferences,
} from "../src/lib/power-designer/match-power-references"
import type {
  PowerReference,
  PowerRequirements,
} from "../src/lib/power-designer/power-reference-metadata-schema"

const limits = {
  inputMinVolts: 4,
  inputMaxVolts: 12,
  outputVolts: 3.3,
  maxLoadAmps: 1,
}
const reference: PowerReference = {
  version: 1,
  name: "publisher/regulator",
  package_release_id: "11111111-1111-4111-8111-111111111111",
  chip: "EXAMPLE-REGULATOR",
  datasheetUrl: "https://example.com/datasheet.pdf",
  sourceUrl: "https://example.com/reference",
  ...limits,
  configurations: [
    {
      ...limits,
      values: { outputVoltage: 3.3 },
      circuitJsonPath: "dist/3v3/circuit.json",
    },
    {
      inputMinVolts: 2,
      inputMaxVolts: 6,
      outputVolts: 1.8,
      maxLoadAmps: 0.6,
      values: { outputVoltage: 1.8 },
      circuitJsonPath: "dist/1v8/circuit.json",
    },
  ],
}

test("matches configuration-specific limits without flattening or mutating the reference", () => {
  const requirements = reference.configurations[1]
  const matches = matchPowerReferences({
    references: [reference],
    requirements,
  })
  expect(matches).toEqual([reference])
  expect(matches[0]).toBe(reference)
  expect(matches[0].outputVolts).toBe(3.3)
  expect(findMatchingPowerConfiguration({ reference, requirements })).toBe(
    reference.configurations[1],
  )
})

test.each([
  { ...limits },
  { ...limits, inputMinVolts: 5, inputMaxVolts: 10, maxLoadAmps: 0.5 },
])(
  "accepts exact boundaries and requirements inside the design envelope: %j",
  (requirements) => {
    expect(
      matchPowerReferences({ references: [reference], requirements }),
    ).toEqual([reference])
  },
)

test.each<PowerRequirements>([
  { ...limits, inputMinVolts: 3.999 },
  { ...limits, inputMaxVolts: 12.001 },
  { ...limits, outputVolts: 3.4 },
  { ...limits, maxLoadAmps: 1.001 },
  { ...limits, inputMinVolts: 13 },
  { ...limits, maxLoadAmps: Number.NaN },
  { ...limits, outputVolts: 0 },
])("rejects unsupported or invalid requirements: %j", (requirements) => {
  expect(
    matchPowerReferences({ references: [reference], requirements }),
  ).toEqual([])
})

test("keeps different publishers' references to the same chip distinct", () => {
  const anotherReference = { ...reference, name: "another-publisher/regulator" }
  expect(
    matchPowerReferences({
      references: [reference, anotherReference],
      requirements: limits,
    }),
  ).toEqual([reference, anotherReference])
})
