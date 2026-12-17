// Microchip MCP1700 fixed 3.3 V low-dropout regulator.
// https://ww1.microchip.com/downloads/en/DeviceDoc/MCP1700-Data-Sheet-20001826F.pdf
export default function Mcp1700Ldo() {
  return (
    <board width="16mm" height="12mm" routingDisabled>
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet />
      <net name="VOUT" isPowerNet />
      <net name="GND" isGroundNet />
      <chip
        name="U1"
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
        capacitance="1uF"
        maxVoltageRating="16V"
        footprint="0603"
        schSheetName="Power"
        schX={3.1}
        schY={-1}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
    </board>
  )
}
