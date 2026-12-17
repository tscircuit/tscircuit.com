// TI LM2596 fixed 5 V buck, based on the datasheet's fixed-output application.
// https://www.ti.com/lit/ds/symlink/lm2596.pdf
export default function Lm2596Buck() {
  return (
    <board
      width="48mm"
      height="36mm"
      layers={2}
      autorouter={{ local: true, allowViaInPad: false }}
      defaultTraceWidth="0.25mm"
      minTraceToPadEdgeClearance="0.15mm"
      minBoardEdgeClearance="0.4mm"
    >
      <schematicsheet name="Power" />
      <net name="VIN" isPowerNet nominalTraceWidth={0.7} />
      <net name="VOUT" isPowerNet nominalTraceWidth={0.75} />
      <net name="SW" nominalTraceWidth={0.55} />
      <net name="GND" isGroundNet nominalTraceWidth={0.75} />
      <chip
        name="U1"
        pcbX={12}
        pcbY={0}
        pcbRotation={0}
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
        pcbX={-1.5}
        pcbY={5.8}
        pcbRotation={180}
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
        pcbX={-13.8}
        pcbY={-1.55}
        pcbRotation={180}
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
        pcbX={-0.4}
        pcbY={-2.2}
        pcbRotation={180}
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
        pcbX={-13.8}
        pcbY={-13}
        pcbRotation={0}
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

      <pinheader
        name="J1"
        pinCount={2}
        pitch="2.54mm"
        pcbX={-10}
        pcbY={12}
        pcbRotation={270}
        schSheetName="Power"
        schX={-7.2}
        schY={2.8}
        pinLabels={{ pin1: "VIN", pin2: "GND" }}
        connections={{ pin1: "net.VIN", pin2: "net.GND" }}
      />
      <silkscreentext text="VIN" pcbX={-10} pcbY={15} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={-10} pcbY={9} fontSize={0.8} />
      <pinheader
        name="J2"
        pinCount={2}
        pitch="2.54mm"
        pcbX={-20}
        pcbY={-12.5}
        pcbRotation={270}
        schSheetName="Power"
        schX={9.6}
        schY={2.8}
        pinLabels={{ pin1: "VOUT", pin2: "GND" }}
        connections={{ pin1: "net.VOUT", pin2: "net.GND" }}
      />
      <silkscreentext text="VOUT" pcbX={-20} pcbY={-9.5} fontSize={0.8} />
      <silkscreentext text="GND" pcbX={-20} pcbY={-15.5} fontSize={0.8} />
      <copperpour
        layer="bottom"
        connectsTo="net.GND"
        clearance="0.2mm"
        boardEdgeMargin="0.4mm"
        coveredWithSolderMask
      />
      <copperpour
        layer="top"
        connectsTo="net.GND"
        clearance="0.25mm"
        boardEdgeMargin="0.4mm"
        useThermalReliefs={false}
        coveredWithSolderMask
      />
      <via
        name="GND1"
        pcbX={22}
        pcbY={2.3}
        holeDiameter="0.3mm"
        outerDiameter="0.65mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
      <via
        name="GND2"
        pcbX={22}
        pcbY={-2.3}
        holeDiameter="0.3mm"
        outerDiameter="0.65mm"
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.GND"
      />
    </board>
  )
}
