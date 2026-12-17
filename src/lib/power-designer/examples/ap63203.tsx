// Diodes Incorporated AP63203, 3.3 V synchronous buck.
// https://www.diodes.com/assets/Datasheets/AP63200-AP63201-AP63203-AP63205.pdf
export default function Ap63203Buck() {
  return (
    <board width="25mm" height="18mm" routingDisabled>
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet />
      <net name="VOUT" isPowerNet />
      <net name="GND" isGroundNet />
      <chip
        name="U1"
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
        resistance="100k"
        footprint="0603"
        schSheetName="Power"
        schX={-3.3}
        schY={-1.5}
        connections={{ pin1: "net.VIN", pin2: "net.EN" }}
      />
      <capacitor
        name="C1"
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
        capacitance="22uF"
        maxVoltageRating="10V"
        footprint="0805"
        schSheetName="Power"
        schX={8.7}
        schY={-0.8}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
    </board>
  )
}
