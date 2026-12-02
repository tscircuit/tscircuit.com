import { expect, test } from "bun:test"
import { Circuit } from "@tscircuit/core"
import { requireRegulatorModel } from "../scripts/power-designer-simulations/require-regulator-model"

// This resistor subcircuit tests model attachment only; it is not a regulator model.
async function renderFixture(withModel: boolean) {
  const circuit = new Circuit()
  circuit.pcbDisabled = true
  circuit.add(
    <board routingDisabled>
      <chip
        name="U1"
        pinLabels={{ pin1: "IN", pin2: "OUT" }}
        schPinArrangement={{
          leftSide: ["pin1"],
          rightSide: ["pin2"],
        }}
        spiceModel={
          withModel ? (
            <spicemodel
              source={
                ".SUBCKT COVERAGE_FIXTURE IN OUT\nR1 IN OUT 1k\n.ENDS COVERAGE_FIXTURE"
              }
              spicePinMapping={{ IN: "pin1", OUT: "pin2" }}
            />
          ) : undefined
        }
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  return circuit.getCircuitJson()
}

test("rejects a real core-rendered chip with no SPICE model", async () => {
  const circuitJson = await renderFixture(false)
  expect(() => requireRegulatorModel(circuitJson)).toThrow(
    "U1 has no mapped SPICE subcircuit",
  )
})

test("recognizes a model compiled by core and attached to the correct chip", async () => {
  const circuitJson = await renderFixture(true)
  const model = requireRegulatorModel(circuitJson)
  expect(Object.keys(model.spice_pin_to_source_port_map).sort()).toEqual([
    "IN",
    "OUT",
  ])
})
