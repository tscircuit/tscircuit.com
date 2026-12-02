// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/ds/symlink/tps61023.pdf
// Schematic demo only. PCB routing, thermal design and hardware validation are not included.
// Chip pads use TI DRL land-pattern dimensions. Passive footprints are illustrative;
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
        manufacturerPartNumber="TPS61023DRLR"
        pinLabels={{
          pin1: "FB",
          pin2: "EN",
          pin3: "VIN",
          pin4: "GND",
          pin5: "SW",
          pin6: "VOUT",
        }}
        schPinArrangement={{
          leftSide: { pins: ["VIN", "EN"], direction: "top-to-bottom" },
          rightSide: {
            pins: ["SW", "VOUT", "FB"],
            direction: "top-to-bottom",
          },
          bottomSide: { pins: ["GND"], direction: "left-to-right" },
        }}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-0.74}
              pcbY={0.5}
              width={0.67}
              height={0.3}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={-0.74}
              pcbY={0.0}
              width={0.67}
              height={0.3}
              shape="rect"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX={-0.74}
              pcbY={-0.5}
              width={0.67}
              height={0.3}
              shape="rect"
            />
            <smtpad
              portHints={["pin4"]}
              pcbX={0.74}
              pcbY={-0.5}
              width={0.67}
              height={0.3}
              shape="rect"
            />
            <smtpad
              portHints={["pin5"]}
              pcbX={0.74}
              pcbY={0.0}
              width={0.67}
              height={0.3}
              shape="rect"
            />
            <smtpad
              portHints={["pin6"]}
              pcbX={0.74}
              pcbY={0.5}
              width={0.67}
              height={0.3}
              shape="rect"
            />
          </footprint>
        }
      />
      <capacitor
        name="C1"
        capacitance="10uF"
        footprint="0603"
        schX={-3.9}
        schY={0}
        schRotation={270}
      />
      <inductor
        name="L1"
        inductance="1uH"
        footprint="1210"
        schX={0.0}
        schY={4}
        schRotation={0}
      />
      <capacitor
        name="C2"
        capacitance="22uF"
        footprint="0805"
        schX={5.85}
        schY={2}
        schRotation={270}
      />
      <capacitor
        name="C3"
        capacitance="22uF"
        footprint="0805"
        schX={7.8}
        schY={2}
        schRotation={270}
      />
      <resistor
        name="R1"
        resistance="732k"
        footprint="0603"
        schX={3.25}
        schY={0}
        schRotation={270}
      />
      <resistor
        name="R2"
        resistance="100k"
        footprint="0603"
        schX={3.25}
        schY={-3}
        schRotation={270}
      />
      <trace from=".U1 > .pin1" to="net.FB" />
      <trace from=".U1 > .pin2" to="net.VIN" />
      <trace from=".U1 > .pin3" to="net.VIN" />
      <trace from=".U1 > .pin4" to="net.GND" />
      <trace from=".U1 > .pin5" to="net.SW" />
      <trace from=".U1 > .pin6" to="net.VOUT" />
      <trace from=".C1 > .pin1" to="net.VIN" />
      <trace from=".C1 > .pin2" to="net.GND" />
      <trace from=".L1 > .pin1" to="net.VIN" />
      <trace from=".L1 > .pin2" to="net.SW" />
      <trace from=".C2 > .pin1" to="net.VOUT" />
      <trace from=".C2 > .pin2" to="net.GND" />
      <trace from=".C3 > .pin1" to="net.VOUT" />
      <trace from=".C3 > .pin2" to="net.GND" />
      <trace from=".R1 > .pin1" to="net.VOUT" />
      <trace from=".R1 > .pin2" to="net.FB" />
      <trace from=".R2 > .pin1" to="net.FB" />
      <trace from=".R2 > .pin2" to="net.GND" />
    </board>
  )
}
