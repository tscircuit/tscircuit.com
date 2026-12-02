// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/pdf/slvu157
// Schematic demo only. PCB routing, thermal design and hardware validation are not included.
// Chip pads use TI DDA land-pattern dimensions. Passive footprints are illustrative;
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
        manufacturerPartNumber="TPS5430DDAR"
        pinLabels={{
          pin1: "BOOT",
          pin2: "NC2",
          pin3: "NC3",
          pin4: "VSENSE",
          pin5: "ENA",
          pin6: "GND",
          pin7: "VIN",
          pin8: "PH",
          pin9: "EP",
        }}
        schPinArrangement={{
          leftSide: {
            pins: ["VIN", "ENA", "NC2", "NC3"],
            direction: "top-to-bottom",
          },
          rightSide: {
            pins: ["BOOT", "PH", "VSENSE"],
            direction: "top-to-bottom",
          },
          bottomSide: { pins: ["GND", "EP"], direction: "left-to-right" },
        }}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              pcbX={-2.7}
              pcbY={1.905}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin2"]}
              pcbX={-2.7}
              pcbY={0.635}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin3"]}
              pcbX={-2.7}
              pcbY={-0.635}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin4"]}
              pcbX={-2.7}
              pcbY={-1.905}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin5"]}
              pcbX={2.7}
              pcbY={-1.905}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin6"]}
              pcbX={2.7}
              pcbY={-0.635}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin7"]}
              pcbX={2.7}
              pcbY={0.635}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin8"]}
              pcbX={2.7}
              pcbY={1.905}
              width={1.55}
              height={0.6}
              shape="rect"
            />
            <smtpad
              portHints={["pin9"]}
              pcbX={0}
              pcbY={0}
              width={2.95}
              height={4.9}
              shape="rect"
            />
          </footprint>
        }
      />
      <capacitor
        name="C1"
        capacitance="4.7uF"
        footprint="1812"
        schX={-3.9}
        schY={2}
        schRotation={270}
      />
      <capacitor
        name="C4"
        capacitance="4.7uF"
        footprint="1812"
        schX={-5.85}
        schY={2}
        schRotation={270}
      />
      <capacitor
        name="C2"
        capacitance="10nF"
        footprint="0603"
        schX={2.6}
        schY={4}
        schRotation={270}
      />
      <inductor
        name="L1"
        inductance="22uH"
        footprint="1210"
        schX={4.55}
        schY={4}
        schRotation={0}
      />
      <diode
        name="D1"
        schottky
        manufacturerPartNumber="B340A"
        footprint="sma"
        schX={2.6}
        schY={1}
        schRotation={90}
      />
      <capacitor
        name="C3"
        capacitance="220uF"
        footprint="2917_p6.2_pw2_ph4"
        schX={6.5}
        schY={1}
        schRotation={270}
      />
      <resistor
        name="R1"
        resistance="10k"
        footprint="0603"
        schX={3.9}
        schY={-1}
        schRotation={270}
      />
      <resistor
        name="R2"
        resistance="3.24k"
        footprint="0603"
        schX={3.9}
        schY={-4}
        schRotation={270}
      />
      <trace from=".U1 > .pin1" to="net.BOOT" />
      <trace from=".U1 > .pin4" to="net.FB" />
      <trace from=".U1 > .pin6" to="net.GND" />
      <trace from=".U1 > .pin7" to="net.VIN" />
      <trace from=".U1 > .pin8" to="net.SW" />
      <trace from=".U1 > .pin9" to="net.GND" />
      <trace from=".C1 > .pin1" to="net.VIN" />
      <trace from=".C1 > .pin2" to="net.GND" />
      <trace from=".C4 > .pin1" to="net.VIN" />
      <trace from=".C4 > .pin2" to="net.GND" />
      <trace from=".C2 > .pin1" to="net.BOOT" />
      <trace from=".C2 > .pin2" to="net.SW" />
      <trace from=".L1 > .pin1" to="net.SW" />
      <trace from=".L1 > .pin2" to="net.VOUT" />
      <trace from=".D1 > .anode" to="net.GND" />
      <trace from=".D1 > .cathode" to="net.SW" />
      <trace from=".C3 > .pin1" to="net.VOUT" />
      <trace from=".C3 > .pin2" to="net.GND" />
      <trace from=".R1 > .pin1" to="net.VOUT" />
      <trace from=".R1 > .pin2" to="net.FB" />
      <trace from=".R2 > .pin1" to="net.FB" />
      <trace from=".R2 > .pin2" to="net.GND" />
    </board>
  )
}
