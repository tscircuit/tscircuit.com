// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/ds/symlink/tps7a20.pdf
// Schematic demo only. PCB routing, thermal design and hardware validation are not included.
// Chip pads use TI DBV land-pattern dimensions. Passive footprints are illustrative;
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
        manufacturerPartNumber="TPS7A2028PDBVR"
        pinLabels={{
          pin1: "IN",
          pin2: "GND",
          pin3: "EN",
          pin4: "NC",
          pin5: "OUT",
        }}
        schPinArrangement={{
          leftSide: { pins: ["IN", "EN"], direction: "top-to-bottom" },
          rightSide: { pins: ["OUT"], direction: "top-to-bottom" },
          bottomSide: { pins: ["GND", "NC"], direction: "left-to-right" },
        }}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-1.3}
              pcbY={0.95}
              width={1.1}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={-1.3}
              pcbY={0}
              width={1.1}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX={-1.3}
              pcbY={-0.95}
              width={1.1}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin4"]}
              pcbX={1.3}
              pcbY={-0.95}
              width={1.1}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin5"]}
              pcbX={1.3}
              pcbY={0.95}
              width={1.1}
              height={0.6}
              shape="rect"
            />
          </footprint>
        }
      />
      <capacitor
        name="C1"
        capacitance="1uF"
        footprint="0603"
        schX={-3.25}
        schY={0}
        schRotation={270}
      />
      <capacitor
        name="C2"
        capacitance="1uF"
        footprint="0603"
        schX={3.25}
        schY={0}
        schRotation={270}
      />
      <trace from=".U1 > .pin1" to="net.VIN" />
      <trace from=".U1 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to="net.VIN" />
      <trace from=".U1 > .pin5" to="net.VOUT" />
      <trace from=".C1 > .pin1" to="net.VIN" />
      <trace from=".C1 > .pin2" to="net.GND" />
      <trace from=".C2 > .pin1" to="net.VOUT" />
      <trace from=".C2 > .pin2" to="net.GND" />
    </board>
  )
}
