// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/ds/symlink/tps63001.pdf
// Schematic demo only. PCB routing, thermal design and hardware validation are not included.
// Chip pads use TI DRC land-pattern dimensions. Passive footprints are illustrative;
// select rated, manufacturer-specific passives and verify their land patterns before PCB work.
// Fixed nominal output: changing component values requires fresh engineering review.
export default function PowerSupply() {
  return (
    <board width="60mm" height="40mm" pcbDisabled>
      <chip
        schWidth={2.4}
        schHeight={2}
        schPinSpacing={0.45}
        name="U1"
        manufacturerPartNumber="TPS63001DRCR"
        pinLabels={{
          pin1: "VOUT",
          pin2: "L2",
          pin3: "PGND",
          pin4: "L1",
          pin5: "VIN",
          pin6: "EN",
          pin7: "PS_SYNC",
          pin8: "VINA",
          pin9: "GND",
          pin10: "FB",
          pin11: "EP",
        }}
        schPinArrangement={{
          leftSide: {
            pins: ["VIN", "EN", "VINA", "PS_SYNC"],
            direction: "top-to-bottom",
          },
          rightSide: {
            pins: ["L1", "L2", "VOUT", "FB"],
            direction: "top-to-bottom",
          },
          bottomSide: {
            pins: ["PGND", "GND", "EP"],
            direction: "left-to-right",
          },
        }}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-1.4}
              pcbY={1.0}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={-1.4}
              pcbY={0.5}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX={-1.4}
              pcbY={0.0}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin4"]}
              pcbX={-1.4}
              pcbY={-0.5}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin5"]}
              pcbX={-1.4}
              pcbY={-1.0}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin6"]}
              pcbX={1.4}
              pcbY={-1.0}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin7"]}
              pcbX={1.4}
              pcbY={-0.5}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin8"]}
              pcbX={1.4}
              pcbY={0.0}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin9"]}
              pcbX={1.4}
              pcbY={0.5}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin10"]}
              pcbX={1.4}
              pcbY={1.0}
              width={0.6}
              height={0.24}
              shape="rect"
            />
            <smtpad
              portHints={["pin11"]}
              pcbX={0}
              pcbY={0}
              width={1.65}
              height={2.4}
              shape="rect"
            />
          </footprint>
        }
      />
      <capacitor
        name="C1"
        capacitance="10uF"
        footprint="0603"
        schX={-6.5}
        schY={2}
        schRotation={270}
      />
      <resistor
        name="R3"
        resistance="100"
        footprint="0603"
        schX={-3.9}
        schY={2}
        schRotation={270}
      />
      <capacitor
        name="C3"
        capacitance="100nF"
        footprint="0603"
        schX={-3.9}
        schY={-2}
        schRotation={270}
      />
      <inductor
        name="L1"
        inductance="2.2uH"
        footprint="1612_p3_pw1.2_ph3.6"
        schX={1.95}
        schY={4}
        schRotation={0}
      />
      <capacitor
        name="C2"
        capacitance="10uF"
        footprint="0603"
        schX={5.2}
        schY={2}
        schRotation={270}
      />
      <capacitor
        name="C4"
        capacitance="10uF"
        footprint="0603"
        schX={7.15}
        schY={2}
        schRotation={270}
      />
      <trace from=".U1 > .pin1" to="net.VOUT" />
      <trace from=".U1 > .pin2" to="net.SW_B" />
      <trace from=".U1 > .pin3" to="net.GND" />
      <trace from=".U1 > .pin4" to="net.SW_A" />
      <trace from=".U1 > .pin5" to="net.VIN" />
      <trace from=".U1 > .pin6" to="net.VIN" />
      <trace from=".U1 > .pin7" to="net.GND" />
      <trace from=".U1 > .pin8" to="net.VINA" />
      <trace from=".U1 > .pin9" to="net.GND" />
      <trace from=".U1 > .pin10" to="net.VOUT" />
      <trace from=".U1 > .pin11" to="net.GND" />
      <trace from=".C1 > .pin1" to="net.VIN" />
      <trace from=".C1 > .pin2" to="net.GND" />
      <trace from=".R3 > .pin1" to="net.VIN" />
      <trace from=".R3 > .pin2" to="net.VINA" />
      <trace from=".C3 > .pin1" to="net.VINA" />
      <trace from=".C3 > .pin2" to="net.GND" />
      <trace from=".L1 > .pin1" to="net.SW_A" />
      <trace from=".L1 > .pin2" to="net.SW_B" />
      <trace from=".C2 > .pin1" to="net.VOUT" />
      <trace from=".C2 > .pin2" to="net.GND" />
      <trace from=".C4 > .pin1" to="net.VOUT" />
      <trace from=".C4 > .pin2" to="net.GND" />
    </board>
  )
}
