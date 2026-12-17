// TI LM2596 fixed 5 V buck, based on the datasheet's fixed-output application.
// https://www.ti.com/lit/ds/symlink/lm2596.pdf
export default function Lm2596Buck() {
  return (
    <board width="50mm" height="30mm" routingDisabled>
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet />
      <net name="VOUT" isPowerNet />
      <net name="GND" isGroundNet />
      <chip
        name="U1"
        manufacturerPartNumber="LM2596S-5.0/NOPB"
        footprint="to263_5_p1.7"
        schSheetName="Power"
        pinLabels={{
          pin1: "VIN",
          pin2: "SW",
          pin3: "GND",
          pin4: "FB",
          pin5: "ON_OFF",
          pin6: "TAB",
        }}
        schPinArrangement={{
          leftSide: { pins: ["VIN", "ON_OFF"], direction: "top-to-bottom" },
          rightSide: { pins: ["SW", "FB"], direction: "top-to-bottom" },
          bottomSide: { pins: ["GND", "TAB"], direction: "left-to-right" },
        }}
        connections={{
          VIN: "net.VIN",
          ON_OFF: "net.GND",
          SW: "net.SW",
          FB: "net.VOUT",
          GND: "net.GND",
          TAB: "net.GND",
        }}
      />
      <capacitor
        name="C1"
        capacitance="470uF"
        manufacturerPartNumber="EEU-FR1V471"
        maxVoltageRating="35V"
        polarized
        footprint="radial_p5_electrolytic"
        schSheetName="Power"
        schX={-4}
        schY={0}
        schRotation={270}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <inductor
        name="L1"
        inductance="33uH"
        maxCurrentRating="3A"
        manufacturerPartNumber="MSS1260-333MLD"
        schSheetName="Power"
        schX={4.3}
        schY={2}
        footprint={
          <footprint>
            <smtpad
              portHints={["pin1"]}
              shape="rect"
              pcbX={-4.65}
              width={4.2}
              height={9.5}
            />
            <smtpad
              portHints={["pin2"]}
              shape="rect"
              pcbX={4.65}
              width={4.2}
              height={9.5}
            />
            <courtyardrect width={14} height={13} />
          </footprint>
        }
        connections={{ pin1: "net.SW", pin2: "net.VOUT" }}
      />
      <diode
        name="D1"
        manufacturerPartNumber="SS34"
        footprint="smb"
        schSheetName="Power"
        schX={2.9}
        schY={-1.75}
        schRotation={90}
        connections={{ anode: "net.GND", cathode: "net.SW" }}
      />
      <capacitor
        name="C2"
        capacitance="220uF"
        manufacturerPartNumber="EEU-FR1E221"
        maxVoltageRating="25V"
        polarized
        footprint="radial_p3.5_electrolytic"
        schSheetName="Power"
        schX={7}
        schY={-1.75}
        schRotation={270}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
    </board>
  )
}
