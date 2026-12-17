// Diodes Incorporated AP63203, 3.3 V synchronous buck.
// https://www.diodes.com/assets/Datasheets/AP63200-AP63201-AP63203-AP63205.pdf
export default function Ap63203Buck() {
  return (
    <board
      width="32mm"
      height="16mm"
      layers={2}
      autorouter={{ local: true, allowViaInPad: false }}
      defaultTraceWidth="0.25mm"
      minTraceToPadEdgeClearance="0.15mm"
      minBoardEdgeClearance="0.4mm"
    >
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth={0.45} />
      <net name="VOUT" isPowerNet nominalTraceWidth={0.5} />
      <net name="SW" nominalTraceWidth={0.45} />
      <net name="GND" isGroundNet nominalTraceWidth={0.5} />
      <chip
        name="U1"
        pcbX={0}
        pcbY={0}
        pcbRotation={0}
        manufacturerPartNumber="AP63203WU-7"
        footprint="sot23_6"
        schSheetName="Power"
        pinLabels={{
          pin1: "FB",
          pin2: "EN",
          pin3: "VIN",
          pin4: "GND",
          pin5: "SW",
          pin6: "BST",
        }}
        schPinArrangement={{
          leftSide: { pins: ["VIN", "EN"], direction: "top-to-bottom" },
          rightSide: { pins: ["BST", "SW", "FB"], direction: "top-to-bottom" },
          bottomSide: { pins: ["GND"], direction: "left-to-right" },
        }}
        connections={{
          VIN: "net.VIN",
          EN: "net.EN",
          GND: "net.GND",
          FB: "net.VOUT",
          SW: "net.SW",
          BST: "net.BST",
        }}
      />
      <resistor
        name="R1"
        pcbX={-3.6}
        pcbY={-0.8}
        pcbRotation={90}
        resistance="100k"
        footprint="0603"
        schSheetName="Power"
        schX={-3.3}
        schY={-1.5}
        connections={{ pin1: "net.VIN", pin2: "net.EN" }}
      />
      <capacitor
        name="C1"
        pcbX={0}
        pcbY={-2.9}
        pcbRotation={0}
        capacitance="10uF"
        maxVoltageRating="50V"
        footprint="1206"
        schSheetName="Power"
        schX={-5.7}
        schY={0}
        schRotation={270}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <capacitor
        name="C2"
        pcbX={3.2}
        pcbY={0.82}
        pcbRotation={270}
        capacitance="100nF"
        maxVoltageRating="25V"
        footprint="0603"
        schSheetName="Power"
        schX={2.6}
        schY={2.8}
        schRotation={270}
        connections={{ pin1: "net.BST", pin2: "net.SW" }}
      />
      <inductor
        name="L1"
        pcbX={7.0}
        pcbY={0.15}
        pcbRotation={0}
        inductance="4.7uH"
        maxCurrentRating="3A"
        footprint="1812"
        schSheetName="Power"
        schX={5.2}
        schY={1.6}
        connections={{ pin1: "net.SW", pin2: "net.VOUT" }}
      />
      <capacitor
        name="C3"
        pcbX={11.3}
        pcbY={-3.4}
        pcbRotation={270}
        capacitance="22uF"
        maxVoltageRating="10V"
        footprint="0805"
        schSheetName="Power"
        schX={6.8}
        schY={-0.8}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
      <capacitor
        name="C4"
        pcbX={13.65}
        pcbY={-2.35}
        pcbRotation={270}
        capacitance="22uF"
        maxVoltageRating="10V"
        footprint="0805"
        schSheetName="Power"
        schX={8.7}
        schY={-0.8}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />

      <pinheader
        name="J1"
        pinCount={2}
        pitch="2.54mm"
        pcbX={-12.8}
        pcbY={-0.4}
        pcbRotation={270}
        schSheetName="Power"
        schX={-8.4}
        schY={2.8}
        pinLabels={{ pin1: "VIN", pin2: "GND" }}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <silkscreentext text="VIN" pcbX={-12.8} pcbY={2.6} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={-12.8} pcbY={-3.4} fontSize={0.8} />
      <pinheader
        name="J2"
        pinCount={2}
        pitch="2.54mm"
        pcbX={13.9}
        pcbY={3.7}
        pcbRotation={270}
        schSheetName="Power"
        schX={11.5}
        schY={2.8}
        pinLabels={{ pin1: "VOUT", pin2: "GND" }}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
      <silkscreentext text="VOUT" pcbX={13.9} pcbY={6.7} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={13.9} pcbY={0.7} fontSize={0.8} />
      <copperpour
        layer="bottom"
        connectsTo="net.GND"
        clearance="0.2mm"
        boardEdgeMargin="0.4mm"
        coveredWithSolderMask
      />
    </board>
  )
}
