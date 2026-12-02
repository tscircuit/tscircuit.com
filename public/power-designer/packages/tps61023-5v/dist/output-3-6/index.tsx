// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/ds/symlink/tps61023.pdf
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
  outputVoltage?: 3.6 | 5
} = {}) {
  if (outputVoltage !== 3.6 && outputVoltage !== 5)
    throw new Error("Unsupported output voltage")
  return (
    <board width="26mm" height="22mm" layers={2} defaultTraceWidth="0.25mm">
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth="1mm" />
      <net name="VOUT" isPowerNet nominalTraceWidth="1mm" />
      <net name="GND" isGroundNet nominalTraceWidth="1mm" />
      <net name="SW" isPowerNet nominalTraceWidth="1mm" />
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
        pcbX={1}
        pcbY={-1.5}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND2"
        pcbX={4.1}
        pcbY={0.6}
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
        cadModel={getBodyModel({ width: 1.2, length: 1.6, height: 0.6 })}
        pcbX={0}
        pcbY={0}
        pcbRotation={0}
        manufacturerPartNumber="TPS61023DRLR"
        schSheetName="Power"
        pinAttributes={{
          pin1: { isInput: true },
          pin2: { isInput: true },
          pin3: { isInput: true, requiresPower: true },
          pin4: { requiresGround: true },
          pin5: { isOutput: true },
          pin6: { isOutput: true, providesPower: true },
        }}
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
            <courtyardrect width={2.6} height={2.1} />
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
        schSheetName="Power"
        name="C1"
        cadModel={getBodyModel({
          width: 2,
          length: 1.25,
          height: 1.25,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={-2.8}
        pcbY={-0.6}
        pcbRotation={90}
        capacitance="10uF"
        manufacturerPartNumber="C2012X5R1E106K125AB"
        maxVoltageRating="25V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C2012X5R1E106K125AB"
        footprint={
          <TwoPadFootprint
            padWidth={0.8}
            padHeight={1.2}
            pitch={1.8}
            width={2.8}
            height={1.9}
          />
        }
        schX={-3.9}
        schY={0}
        schRotation={270}
      />
      <inductor
        schSheetName="Power"
        name="L1"
        cadModel={getBodyModel({ width: 4, length: 4, height: 3.1 })}
        pcbX={1}
        pcbY={3.4}
        pcbRotation={0}
        manufacturerPartNumber="XEL4030-102MEC"
        maxCurrentRating="8.4A"
        datasheetUrl="https://www.coilcraft.com/getmedia/8245f050-f190-4295-8c41-7c03d662ee3d/xel4030.pdf"
        inductance="1uH"
        footprint={
          <TwoPadFootprint
            padWidth={1.2}
            padHeight={3.4}
            pitch={3}
            width={4.5}
            height={4.5}
          />
        }
        schX={0.0}
        schY={4}
        schRotation={0}
      />
      <capacitor
        schSheetName="Power"
        name="C2"
        cadModel={getBodyModel({
          width: 2,
          length: 1.25,
          height: 1.25,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={3.1}
        pcbY={-0.5}
        pcbRotation={90}
        capacitance="22uF"
        manufacturerPartNumber="C2012X5R1E226M125AC"
        maxVoltageRating="25V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C2012X5R1E226M125AC"
        footprint={
          <TwoPadFootprint
            padWidth={0.8}
            padHeight={1.2}
            pitch={1.8}
            width={2.8}
            height={1.9}
          />
        }
        schX={5.85}
        schY={2}
        schRotation={270}
      />
      <capacitor
        schSheetName="Power"
        name="C3"
        cadModel={getBodyModel({
          width: 2,
          length: 1.25,
          height: 1.25,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={5.5}
        pcbY={-0.5}
        pcbRotation={90}
        capacitance="22uF"
        manufacturerPartNumber="C2012X5R1E226M125AC"
        maxVoltageRating="25V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C2012X5R1E226M125AC"
        footprint={
          <TwoPadFootprint
            padWidth={0.8}
            padHeight={1.2}
            pitch={1.8}
            width={2.8}
            height={1.9}
          />
        }
        schX={7.8}
        schY={2}
        schRotation={270}
      />
      <resistor
        schSheetName="Power"
        name="R1"
        cadModel={getBodyModel({ width: 1.55, length: 0.85, height: 0.45 })}
        pcbX={0}
        pcbY={-3.4}
        pcbRotation={90}
        resistance={outputVoltage === 5 ? "732k" : "499k"}
        tolerance="1%"
        manufacturerPartNumber={
          outputVoltage === 5 ? "CRCW0603732KFKEA" : "CRCW0603499KFKEA"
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
        schX={3.25}
        schY={0}
        schRotation={270}
      />
      <resistor
        schSheetName="Power"
        name="R2"
        cadModel={getBodyModel({ width: 1.55, length: 0.85, height: 0.45 })}
        pcbX={-3}
        pcbY={-3.8}
        pcbRotation={0}
        resistance="100k"
        tolerance="1%"
        manufacturerPartNumber="CRCW0603100KFKEA"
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

export default function ConfiguredPowerSupply() {
  return <PowerSupply outputVoltage={3.6} />
}
