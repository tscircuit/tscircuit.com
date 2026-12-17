// Microchip MCP1700 fixed 3.3 V low-dropout regulator.
// https://ww1.microchip.com/downloads/en/DeviceDoc/MCP1700-Data-Sheet-20001826F.pdf
export default function Mcp1700Ldo() {
  return (
    <board
      width="18mm"
      height="11mm"
      layers={2}
      autorouter={{ local: true, allowViaInPad: false }}
      defaultTraceWidth="0.25mm"
      minTraceToPadEdgeClearance="0.15mm"
      minBoardEdgeClearance="0.4mm"
    >
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth={0.35} />
      <net name="VOUT" isPowerNet nominalTraceWidth={0.35} />
      <net name="GND" isGroundNet nominalTraceWidth={0.35} />
      <chip
        name="U1"
        pcbX={0}
        pcbY={0}
        pcbRotation={180}
        manufacturerPartNumber="MCP1700T-3302E/TT"
        footprint="sot23"
        schSheetName="Power"
        pinLabels={{ pin1: "GND", pin2: "VOUT", pin3: "VIN" }}
        schPinArrangement={{
          leftSide: { pins: ["VIN"], direction: "top-to-bottom" },
          rightSide: { pins: ["VOUT"], direction: "top-to-bottom" },
          bottomSide: { pins: ["GND"], direction: "left-to-right" },
        }}
        connections={{ VIN: "net.VIN", VOUT: "net.VOUT", GND: "net.GND" }}
      />
      <capacitor
        name="C1"
        pcbX={-3.4}
        pcbY={-0.45}
        pcbRotation={270}
        capacitance="1uF"
        maxVoltageRating="16V"
        footprint="0603"
        schSheetName="Power"
        schX={-3.1}
        schY={-1}
        schRotation={270}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <capacitor
        name="C2"
        pcbX={3.4}
        pcbY={0}
        pcbRotation={270}
        capacitance="1uF"
        maxVoltageRating="16V"
        footprint="0603"
        schSheetName="Power"
        schX={3.1}
        schY={-1}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />

      <pinheader
        name="J1"
        pinCount={2}
        pitch="2.54mm"
        pcbX={-6.7}
        pcbY={0}
        pcbRotation={270}
        schSheetName="Power"
        schX={-6}
        schY={2.8}
        pinLabels={{ pin1: "VIN", pin2: "GND" }}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <silkscreentext text="VIN" pcbX={-6.7} pcbY={3} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={-6.7} pcbY={-3} fontSize={0.8} />
      <pinheader
        name="J2"
        pinCount={2}
        pitch="2.54mm"
        pcbX={6.7}
        pcbY={0}
        pcbRotation={270}
        schSheetName="Power"
        schX={6}
        schY={2.8}
        pinLabels={{ pin1: "VOUT", pin2: "GND" }}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
      <silkscreentext text="VOUT" pcbX={6.7} pcbY={3} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={6.7} pcbY={-3} fontSize={0.8} />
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
