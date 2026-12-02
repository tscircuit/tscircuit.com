// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/pdf/slvu483
// Schematic demo only. PCB routing, thermal design and hardware validation are not included.
// Chip pads use TI DSG land-pattern dimensions. Passive footprints are illustrative;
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
        manufacturerPartNumber="TPS62160DSGR"
        pinLabels={{
          pin1: "PGND",
          pin2: "VIN",
          pin3: "EN",
          pin4: "AGND",
          pin5: "FB",
          pin6: "VOS",
          pin7: "SW",
          pin8: "PG",
          pin9: "EP",
        }}
        schPinArrangement={{
          leftSide: { pins: ["VIN", "EN", "PG"], direction: "top-to-bottom" },
          rightSide: {
            pins: ["SW", "VOS", "FB"],
            direction: "top-to-bottom",
          },
          bottomSide: {
            pins: ["PGND", "AGND", "EP"],
            direction: "left-to-right",
          },
        }}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-0.95}
              pcbY={0.75}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={-0.95}
              pcbY={0.25}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX={-0.95}
              pcbY={-0.25}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin4"]}
              pcbX={-0.95}
              pcbY={-0.75}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin5"]}
              pcbX={0.95}
              pcbY={-0.75}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin6"]}
              pcbX={0.95}
              pcbY={-0.25}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin7"]}
              pcbX={0.95}
              pcbY={0.25}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin8"]}
              pcbX={0.95}
              pcbY={0.75}
              width={0.5}
              height={0.25}
              shape="rect"
            />
            <smtpad
              portHints={["pin9"]}
              pcbX={0}
              pcbY={0}
              width={0.9}
              height={1.6}
              shape="rect"
            />
          </footprint>
        }
      />
      <capacitor
        name="C1"
        capacitance="10uF"
        footprint="0805"
        schX={-4.55}
        schY={2}
        schRotation={270}
      />
      <capacitor
        name="C5"
        capacitance="68uF"
        footprint="2512"
        schX={-6.5}
        schY={2}
        schRotation={270}
      />
      <inductor
        name="L1"
        inductance="2.2uH"
        footprint="1206"
        schX={2.6}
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
      <resistor
        name="R1"
        resistance="1.21M"
        footprint="0603"
        schX={3.25}
        schY={0}
        schRotation={270}
      />
      <resistor
        name="R2"
        resistance="383k"
        footprint="0603"
        schX={3.25}
        schY={-3}
        schRotation={270}
      />
      <resistor
        name="R3"
        resistance="100k"
        footprint="0603"
        schX={-3.25}
        schY={-3}
        schRotation={270}
      />
      <trace from=".U1 > .pin1" to="net.GND" />
      <trace from=".U1 > .pin2" to="net.VIN" />
      <trace from=".U1 > .pin3" to="net.VIN" />
      <trace from=".U1 > .pin4" to="net.GND" />
      <trace from=".U1 > .pin5" to="net.FB" />
      <trace from=".U1 > .pin6" to="net.VOUT" />
      <trace from=".U1 > .pin7" to="net.SW" />
      <trace from=".U1 > .pin8" to="net.PG" />
      <trace from=".U1 > .pin9" to="net.GND" />
      <trace from=".C1 > .pin1" to="net.VIN" />
      <trace from=".C1 > .pin2" to="net.GND" />
      <trace from=".C5 > .pin1" to="net.VIN" />
      <trace from=".C5 > .pin2" to="net.GND" />
      <trace from=".L1 > .pin1" to="net.SW" />
      <trace from=".L1 > .pin2" to="net.VOUT" />
      <trace from=".C2 > .pin1" to="net.VOUT" />
      <trace from=".C2 > .pin2" to="net.GND" />
      <trace from=".R1 > .pin1" to="net.VOUT" />
      <trace from=".R1 > .pin2" to="net.FB" />
      <trace from=".R2 > .pin1" to="net.FB" />
      <trace from=".R2 > .pin2" to="net.GND" />
      <trace from=".R3 > .pin1" to="net.VOUT" />
      <trace from=".R3 > .pin2" to="net.PG" />
    </board>
  )
}
