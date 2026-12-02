// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/ds/symlink/tps7a20.pdf
// Named parts and rated passives; see docs/power-designer-electrical-review.md for substitutions and limits.
// PCB routing remains an engineering draft, not hardware-validated.
// Fixed nominal output: changing components requires a new electrical review.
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

export function PowerSupply() {
  return (
    <board width="18mm" height="14mm" layers={2} defaultTraceWidth="0.25mm">
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth="0.5mm" />
      <net name="VOUT" isPowerNet nominalTraceWidth="0.5mm" />
      <net name="GND" isGroundNet nominalTraceWidth="0.5mm" />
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
        pcbX={-2.6}
        pcbY={-1.2}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND2"
        pcbX={2.6}
        pcbY={-1.2}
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
        cadModel={getBodyModel({ width: 1.6, length: 2.9, height: 1.1 })}
        pcbX={0}
        pcbY={0}
        pcbRotation={0}
        manufacturerPartNumber="TPS7A2028PDBVR"
        schSheetName="Power"
        pinAttributes={{
          pin1: { isInput: true, requiresPower: true },
          pin2: { requiresGround: true },
          pin3: { isInput: true },
          pin4: { doNotConnect: true },
          pin5: { isOutput: true, providesPower: true },
        }}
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
            <courtyardrect width={4.2} height={3.5} />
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
        schSheetName="Power"
        name="C1"
        cadModel={getBodyModel({
          width: 1.6,
          length: 0.8,
          height: 0.8,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={-3}
        pcbY={0.95}
        pcbRotation={90}
        capacitance="1uF"
        manufacturerPartNumber="C1608X7R1E105K080AB"
        maxVoltageRating="25V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C1608X7R1E105K080AB"
        footprint={
          <TwoPadFootprint
            padWidth={0.7}
            padHeight={0.7}
            pitch={1.4}
            width={2.3}
            height={1.4}
          />
        }
        schX={-3.25}
        schY={0}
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
        pcbX={3}
        pcbY={0.95}
        pcbRotation={90}
        capacitance="1uF"
        manufacturerPartNumber="C1608X7R1E105K080AB"
        maxVoltageRating="25V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C1608X7R1E105K080AB"
        footprint={
          <TwoPadFootprint
            padWidth={0.7}
            padHeight={0.7}
            pitch={1.4}
            width={2.3}
            height={1.4}
          />
        }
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

export default function ConfiguredPowerSupply() {
  return <PowerSupply />
}
