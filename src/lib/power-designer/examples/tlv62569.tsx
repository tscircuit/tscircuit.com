// TI TLV62569, 3.3 V synchronous buck.
// https://www.ti.com/lit/ds/symlink/tlv62569.pdf
export default function Tlv62569Buck() {
  return (
    <board
      width="28mm"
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
        pcbRotation={180}
        manufacturerPartNumber="TLV62569DBVR"
        footprint="sot23_5"
        schSheetName="Power"
        pinLabels={{
          pin1: "EN",
          pin2: "GND",
          pin3: "SW",
          pin4: "VIN",
          pin5: "FB",
        }}
        schPinArrangement={{
          leftSide: { pins: ["VIN", "EN"], direction: "top-to-bottom" },
          rightSide: { pins: ["SW", "FB"], direction: "top-to-bottom" },
          bottomSide: { pins: ["GND"], direction: "left-to-right" },
        }}
        connections={{
          VIN: "net.VIN",
          EN: "net.VIN",
          GND: "net.GND",
          SW: "net.SW",
          FB: "net.FB",
        }}
      />
      <capacitor
        name="C1"
        pcbX={-3.8}
        pcbY={0.65}
        pcbRotation={270}
        capacitance="10uF"
        maxVoltageRating="16V"
        footprint="0805"
        schSheetName="Power"
        schX={-3}
        schY={0}
        schRotation={270}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <inductor
        name="L1"
        pcbX={4.7}
        pcbY={0.95}
        pcbRotation={0}
        inductance="2.2uH"
        maxCurrentRating="3A"
        footprint="1210"
        schSheetName="Power"
        schX={3.4}
        schY={2}
        connections={{ pin1: "net.SW", pin2: "net.VOUT" }}
      />
      <capacitor
        name="C2"
        pcbX={8.0}
        pcbY={0.2}
        pcbRotation={270}
        capacitance="22uF"
        maxVoltageRating="10V"
        footprint="0805"
        schSheetName="Power"
        schX={6.6}
        schY={0}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
      <resistor
        name="R1"
        pcbX={0.8}
        pcbY={-3.25}
        pcbRotation={180}
        resistance="450k"
        tolerance="1%"
        footprint="0603"
        schSheetName="Power"
        schX={3.6}
        schY={0}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.FB" }}
      />
      <resistor
        name="R2"
        pcbX={-2.7}
        pcbY={-3.25}
        pcbRotation={180}
        resistance="100k"
        tolerance="1%"
        footprint="0603"
        schSheetName="Power"
        schX={3.6}
        schY={-2.8}
        schRotation={270}
        connections={{ pin1: "net.FB", pin2: "net.GND" }}
      />

      <pinheader
        name="J1"
        pinCount={2}
        pitch="2.54mm"
        pcbX={-9}
        pcbY={0}
        pcbRotation={270}
        schSheetName="Power"
        schX={-6}
        schY={2.8}
        pinLabels={{ pin1: "VIN", pin2: "GND" }}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <silkscreentext text="VIN" pcbX={-9} pcbY={3} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={-9} pcbY={-3} fontSize={0.8} />
      <pinheader
        name="J2"
        pinCount={2}
        pitch="2.54mm"
        pcbX={11}
        pcbY={0}
        pcbRotation={270}
        schSheetName="Power"
        schX={9}
        schY={2.8}
        pinLabels={{ pin1: "VOUT", pin2: "GND" }}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
      <silkscreentext text="VOUT" pcbX={11} pcbY={3} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={11} pcbY={-3} fontSize={0.8} />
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
