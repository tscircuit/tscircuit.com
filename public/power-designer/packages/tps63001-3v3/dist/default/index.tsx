// Original editable tscircuit transcription; official circuit: https://www.ti.com/lit/ds/symlink/tps63001.pdf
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
    <board width="26mm" height="24mm" layers={2} defaultTraceWidth="0.25mm">
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth="0.5mm" />
      <net name="VOUT" isPowerNet nominalTraceWidth="0.5mm" />
      <net name="GND" isGroundNet nominalTraceWidth="0.5mm" />
      <net name="SW_A" isPowerNet nominalTraceWidth="0.5mm" />
      <net name="SW_B" isPowerNet nominalTraceWidth="0.5mm" />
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
        pcbY={-0.6}
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND2"
        pcbX={0}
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
        cadModel={getBodyModel({ width: 3, length: 3, height: 1 })}
        pcbX={0}
        pcbY={0}
        pcbRotation={0}
        manufacturerPartNumber="TPS63001DRCR"
        schSheetName="Power"
        pinAttributes={{
          pin1: { isOutput: true, providesPower: true },
          pin2: { isBidirectional: true },
          pin3: { requiresGround: true },
          pin4: { isBidirectional: true },
          pin5: { isInput: true, requiresPower: true },
          pin6: { isInput: true },
          pin7: { isInput: true },
          pin8: { isInput: true, requiresPower: true },
          pin9: { requiresGround: true },
          pin10: { isInput: true },
          pin11: { requiresGround: true },
        }}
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
            <courtyardrect width={3.9} height={3.5} />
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
        schSheetName="Power"
        name="C1"
        cadModel={getBodyModel({
          width: 2,
          length: 1.25,
          height: 1.25,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={-1.3}
        pcbY={-3}
        pcbRotation={0}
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
        schX={-6.5}
        schY={2}
        schRotation={270}
      />
      <resistor
        schSheetName="Power"
        name="R3"
        cadModel={getBodyModel({ width: 1.55, length: 0.85, height: 0.45 })}
        pcbX={3}
        pcbY={-2.5}
        pcbRotation={90}
        resistance="100"
        tolerance="1%"
        manufacturerPartNumber="CRCW0603100RFKEA"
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
        schX={-3.9}
        schY={2}
        schRotation={270}
      />
      <capacitor
        schSheetName="Power"
        name="C3"
        cadModel={getBodyModel({
          width: 1.6,
          length: 0.8,
          height: 0.8,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={3}
        pcbY={0.5}
        pcbRotation={90}
        capacitance="100nF"
        manufacturerPartNumber="C1608X7R1H104K080AA"
        maxVoltageRating="50V"
        datasheetUrl="https://product.tdk.com/en/search/capacitor/ceramic/mlcc/info?part_no=C1608X7R1H104K080AA"
        footprint={
          <TwoPadFootprint
            padWidth={0.7}
            padHeight={0.7}
            pitch={1.4}
            width={2.3}
            height={1.4}
          />
        }
        schX={-3.9}
        schY={-2}
        schRotation={270}
      />
      <inductor
        schSheetName="Power"
        name="L1"
        cadModel={getBodyModel({ width: 3, length: 3, height: 1.2 })}
        pcbX={-4}
        pcbY={0}
        pcbRotation={90}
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
        schX={1.95}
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
        pcbX={-1.3}
        pcbY={3}
        pcbRotation={0}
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
        schX={5.2}
        schY={2}
        schRotation={270}
      />
      <capacitor
        schSheetName="Power"
        name="C4"
        cadModel={getBodyModel({
          width: 2,
          length: 1.25,
          height: 1.25,
          color: [0.55, 0.4, 0.22],
        })}
        pcbX={-1.3}
        pcbY={5.4}
        pcbRotation={0}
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

export default function ConfiguredPowerSupply() {
  return <PowerSupply />
}
