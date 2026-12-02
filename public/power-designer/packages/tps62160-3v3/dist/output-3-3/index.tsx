// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/pdf/slvu483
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
  outputVoltage = 3.3,
}: {
  outputVoltage?: 1.8 | 3.3
} = {}) {
  if (outputVoltage !== 1.8 && outputVoltage !== 3.3)
    throw new Error("Unsupported output voltage")
  return (
    <board width="32mm" height="24mm" layers={2} defaultTraceWidth="0.25mm">
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth="0.5mm" />
      <net name="VOUT" isPowerNet nominalTraceWidth="0.5mm" />
      <net name="GND" isGroundNet nominalTraceWidth="0.5mm" />
      <net name="SW" isPowerNet nominalTraceWidth="0.5mm" />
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
        pcbX={0}
        pcbY={-0.45}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND2"
        pcbX={0}
        pcbY={0.45}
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
        cadModel={getBodyModel({ width: 2, length: 2, height: 0.8 })}
        pcbX={0}
        pcbY={0}
        pcbRotation={0}
        manufacturerPartNumber="TPS62160DSGR"
        schSheetName="Power"
        pinAttributes={{
          pin1: { requiresGround: true },
          pin2: { requiresPower: true, isInput: true },
          pin3: { isInput: true },
          pin4: { requiresGround: true },
          pin5: { isInput: true },
          pin6: { isInput: true },
          pin7: { isOutput: true },
          pin8: {
            isOutput: true,
            canUseOpenDrain: true,
            isUsingOpenDrain: true,
          },
          pin9: { requiresGround: true },
        }}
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
            <courtyardrect width={2.9} height={2.5} />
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
        schSheetName="Power"
        name="C1"
        cadModel={getBodyModel({
          width: 2,
          length: 1.25,
          height: 1.25,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={-2.7}
        pcbY={0.25}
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
        schX={-4.55}
        schY={2}
        schRotation={270}
      />
      <capacitor
        schSheetName="Power"
        name="C5"
        cadModel={getBodyModel({
          width: 7.3,
          length: 6.1,
          height: 3.75,
          color: [0.25, 0.22, 0.18],
        })}
        pcbX={-8.3}
        pcbY={0}
        pcbRotation={0}
        capacitance="68uF"
        manufacturerPartNumber="TPSV686M035R0150"
        maxVoltageRating="35V"
        datasheetUrl="https://datasheets.kyocera-avx.com/TPS.pdf"
        polarized
        footprint={
          <TwoPadFootprint
            padWidth={2}
            padHeight={3.3}
            pitch={6.2}
            width={8.7}
            height={6.6}
          />
        }
        schX={-6.5}
        schY={2}
        schRotation={270}
      />
      <inductor
        schSheetName="Power"
        name="L1"
        cadModel={getBodyModel({ width: 3, length: 3, height: 1.2 })}
        pcbX={3.3}
        pcbY={1}
        pcbRotation={0}
        manufacturerPartNumber="VLS3012CX-2R2M-1"
        maxCurrentRating="2.55A"
        datasheetUrl="https://product.tdk.com/en/search/inductor/inductor/smd/info?part_no=VLS3012CX-2R2M-1"
        inductance="2.2uH"
        footprint={
          <TwoPadFootprint
            padWidth={1}
            padHeight={3}
            pitch={2}
            width={3.5}
            height={3.5}
          />
        }
        schX={2.6}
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
        pcbX={6.7}
        pcbY={0.25}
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
      <resistor
        schSheetName="Power"
        name="R1"
        cadModel={getBodyModel({ width: 1.55, length: 0.85, height: 0.45 })}
        pcbX={3}
        pcbY={-2.5}
        pcbRotation={90}
        resistance={outputVoltage === 3.3 ? "1.21M" : "475k"}
        tolerance="1%"
        manufacturerPartNumber={
          outputVoltage === 3.3 ? "CRCW06031M21FKEA" : "CRCW0603475KFKEA"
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
        pcbX={0}
        pcbY={-3}
        pcbRotation={0}
        resistance="383k"
        tolerance="1%"
        manufacturerPartNumber="CRCW0603383KFKEA"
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
      <resistor
        schSheetName="Power"
        name="R3"
        cadModel={getBodyModel({ width: 1.55, length: 0.85, height: 0.45 })}
        pcbX={0}
        pcbY={3}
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

export default function ConfiguredPowerSupply() {
  return <PowerSupply outputVoltage={3.3} />
}
