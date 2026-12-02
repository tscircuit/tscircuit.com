// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/pdf/slvu157
// Named parts and rated passives; see docs/power-designer-electrical-review.md for substitutions and limits.
// PCB routing remains an engineering draft, not hardware-validated.
// Discrete reviewed output settings; see docs/power-designer-configurations.md.
// Original copper geometry, dimensions in mm; no vendor CAD assets are embedded.
function TwoPadFootprint({
  padWidth,
  padHeight,
  pitch,
  width,
  height,
}: {
  padWidth: number
  padHeight: number
  pitch: number
  width: number
  height: number
}) {
  return (
    <footprint>
      <smtpad
        portHints={["pin1"]}
        pcbX={-pitch / 2}
        pcbY={0}
        width={padWidth}
        height={padHeight}
        shape="rect"
      />
      <smtpad
        portHints={["pin2"]}
        pcbX={pitch / 2}
        pcbY={0}
        width={padWidth}
        height={padHeight}
        shape="rect"
      />
      <courtyardrect width={width} height={height} />
    </footprint>
  )
}

// Mechanical body envelopes only, authored from datasheet dimensions; no vendor model files.
function getBodyModel({
  width,
  length,
  height,
  color = [0.12, 0.12, 0.14],
}: {
  width: number
  length: number
  height: number
  color?: [number, number, number]
}) {
  return {
    jscad: {
      type: "colorize",
      color,
      shape: {
        type: "cuboid",
        size: [width, length, height],
        center: [0, 0, height / 2],
      },
    },
  }
}

export function PowerSupply({
  outputVoltage = 5,
}: {
  outputVoltage?: 3.3 | 5
} = {}) {
  if (outputVoltage !== 3.3 && outputVoltage !== 5)
    throw new Error("Unsupported output voltage")
  return (
    <board width="56mm" height="46mm" layers={2} defaultTraceWidth="0.25mm">
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth="0.8mm" />
      <net name="VOUT" isPowerNet nominalTraceWidth="0.8mm" />
      <net name="GND" isGroundNet nominalTraceWidth="0.8mm" />
      <net name="SW" isPowerNet nominalTraceWidth="0.8mm" />
      <copperpour
        layer="top"
        connectsTo="net.GND"
        clearance="0.2mm"
        boardEdgeMargin="0.5mm"
        useThermalReliefs={false}
      />
      <copperpour
        layer="bottom"
        connectsTo="net.GND"
        clearance="0.2mm"
        boardEdgeMargin="0.5mm"
        useThermalReliefs={false}
      />
      <via
        name="GND1"
        pcbX={-0.65}
        pcbY={-1}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND2"
        pcbX={0.65}
        pcbY={-1}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND3"
        pcbX={-0.65}
        pcbY={1}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND4"
        pcbX={0.65}
        pcbY={1}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />

      <chip
        schWidth={2.4}
        schHeight={2}
        name="U1"
        cadModel={getBodyModel({ width: 3.9, length: 4.9, height: 1.75 })}
        pcbX={0}
        pcbY={0}
        pcbRotation={0}
        manufacturerPartNumber="TPS5430DDAR"
        schSheetName="Power"
        pinAttributes={{
          pin1: { isPassive: true },
          pin2: { doNotConnect: true },
          pin3: { doNotConnect: true },
          pin4: { isInput: true },
          pin5: { isInput: true },
          pin6: { requiresGround: true },
          pin7: { requiresPower: true, isInput: true },
          pin8: { isOutput: true },
          pin9: { requiresGround: true },
        }}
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
            <courtyardrect width={7.5} height={5.5} />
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
        schSheetName="Power"
        name="C1"
        cadModel={getBodyModel({
          width: 4.5,
          length: 3.2,
          height: 2,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={8}
        pcbY={-3.5}
        pcbRotation={0}
        capacitance="4.7uF"
        manufacturerPartNumber="C4532X7R1H475K200KB"
        maxVoltageRating="50V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C4532X7R1H475K200KB"
        footprint={
          <TwoPadFootprint
            padWidth={1.3}
            padHeight={3}
            pitch={4.7}
            width={6.5}
            height={4.1}
          />
        }
        schX={-3.9}
        schY={2}
        schRotation={270}
      />
      <capacitor
        schSheetName="Power"
        name="C4"
        cadModel={getBodyModel({
          width: 4.5,
          length: 3.2,
          height: 2,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={8}
        pcbY={-8.5}
        pcbRotation={0}
        capacitance="4.7uF"
        manufacturerPartNumber="C4532X7R1H475K200KB"
        maxVoltageRating="50V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C4532X7R1H475K200KB"
        footprint={
          <TwoPadFootprint
            padWidth={1.3}
            padHeight={3}
            pitch={4.7}
            width={6.5}
            height={4.1}
          />
        }
        schX={-5.85}
        schY={2}
        schRotation={270}
      />
      <capacitor
        schSheetName="Power"
        name="C2"
        cadModel={getBodyModel({
          width: 1.6,
          length: 0.8,
          height: 0.8,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={-0.5}
        pcbY={4.5}
        pcbRotation={0}
        capacitance="10nF"
        manufacturerPartNumber="C1608X7R1H103K080AA"
        maxVoltageRating="50V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C1608X7R1H103K080AA"
        footprint={
          <TwoPadFootprint
            padWidth={0.7}
            padHeight={0.7}
            pitch={1.4}
            width={2.3}
            height={1.4}
          />
        }
        schX={2.6}
        schY={4}
        schRotation={270}
      />
      <inductor
        schSheetName="Power"
        name="L1"
        cadModel={getBodyModel({ width: 12.3, length: 12.3, height: 8 })}
        pcbX={7.8}
        pcbY={14}
        pcbRotation={90}
        manufacturerPartNumber="MSS1278-223MLD"
        maxCurrentRating="4A"
        datasheetUrl="https://www.coilcraft.com/getmedia/6eb5ea38-40e4-41a6-9f92-3cdf8e907dcd/mss1278.pdf"
        inductance="22uH"
        footprint={
          <TwoPadFootprint
            padWidth={4}
            padHeight={5.5}
            pitch={8.5}
            width={12.8}
            height={12.8}
          />
        }
        schX={4.55}
        schY={4}
        schRotation={0}
      />
      <diode
        schSheetName="Power"
        name="D1"
        pcbX={6}
        pcbY={4.8}
        pcbRotation={0}
        schottky
        manufacturerPartNumber="B340A"
        footprint="sma"
        schX={2.6}
        schY={1}
        schRotation={90}
      />
      <capacitor
        schSheetName="Power"
        name="C3"
        cadModel={getBodyModel({
          width: 7.3,
          length: 4.3,
          height: 3.8,
          color: [0.25, 0.22, 0.18],
        })}
        pcbX={19}
        pcbY={14}
        pcbRotation={0}
        capacitance="220uF"
        manufacturerPartNumber="10TPB220M"
        maxVoltageRating="10V"
        datasheetUrl="https://na.industrial.panasonic.com/products/capacitors/polymer-capacitors/series/13175/model/13243"
        polarized
        footprint={
          <TwoPadFootprint
            padWidth={2}
            padHeight={2.8}
            pitch={6.2}
            width={8.7}
            height={4.8}
          />
        }
        schX={6.5}
        schY={1}
        schRotation={270}
      />
      <resistor
        schSheetName="Power"
        name="R1"
        cadModel={getBodyModel({ width: 1.55, length: 0.85, height: 0.45 })}
        pcbX={-5}
        pcbY={-4.8}
        pcbRotation={90}
        resistance="10k"
        tolerance="1%"
        manufacturerPartNumber="CRCW060310K0FKEA"
        datasheetUrl="https://www.vishay.com/docs/20035/dcrcwe3.pdf"
        footprint={
          <TwoPadFootprint
            padWidth={0.9}
            padHeight={0.95}
            pitch={1.55}
            width={3}
            height={1.7}
          />
        }
        schX={3.9}
        schY={-1}
        schRotation={270}
      />
      <resistor
        schSheetName="Power"
        name="R2"
        cadModel={getBodyModel({ width: 1.55, length: 0.85, height: 0.45 })}
        pcbX={-5}
        pcbY={-8.5}
        pcbRotation={90}
        resistance={outputVoltage === 5 ? "3.24k" : "5.90k"}
        tolerance="1%"
        manufacturerPartNumber={
          outputVoltage === 5 ? "CRCW06033K24FKEA" : "CRCW06035K90FKEA"
        }
        datasheetUrl="https://www.vishay.com/docs/20035/dcrcwe3.pdf"
        footprint={
          <TwoPadFootprint
            padWidth={0.9}
            padHeight={0.95}
            pitch={1.55}
            width={3}
            height={1.7}
          />
        }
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

export default function ConfiguredPowerSupply() {
  return <PowerSupply outputVoltage={3.3} />
}
