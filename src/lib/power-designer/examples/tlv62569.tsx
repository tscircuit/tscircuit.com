// TI TLV62569, 3.3 V synchronous buck.
// https://www.ti.com/lit/ds/symlink/tlv62569.pdf
export default function Tlv62569Buck() {
  return (
    <board width="22mm" height="16mm" routingDisabled>
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet />
      <net name="VOUT" isPowerNet />
      <net name="GND" isGroundNet />
      <chip
        name="U1"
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
        resistance="100k"
        tolerance="1%"
        footprint="0603"
        schSheetName="Power"
        schX={3.6}
        schY={-2.8}
        schRotation={270}
        connections={{ pin1: "net.FB", pin2: "net.GND" }}
      />
    </board>
  )
}
