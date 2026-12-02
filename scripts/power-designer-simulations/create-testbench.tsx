import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react"

type SupplyBoard = ReactElement<{
  children?: ReactNode
  routingDisabled?: boolean
}>

export function createTestbench({
  supply,
  inputVolts,
  loadOhms,
  name,
  duration = "5ms",
  timePerStep = "0.2us",
  spiceModel,
}: {
  supply: SupplyBoard
  inputVolts: number
  loadOhms: number
  name: string
  duration?: string
  timePerStep?: string
  spiceModel?: ReactNode
}) {
  const children = Children.toArray(supply.props.children).map((child) => {
    if (
      spiceModel &&
      isValidElement<{ name?: string; spiceModel?: ReactNode }>(child) &&
      child.type === "chip" &&
      child.props.name === "U1"
    )
      return cloneElement(child, { spiceModel })
    return child
  })
  return cloneElement(
    supply,
    { routingDisabled: true },
    children,
    <voltagesource
      name="V_IN"
      voltage={inputVolts}
      waveShape="square"
      pulseDelay="100us"
      riseTime="10us"
      fallTime="10us"
      pulseWidth="40ms"
      period="80ms"
      schX={-10}
      schY={0}
      schSheetName="Power"
    />,
    <resistor
      name="R_LOAD"
      resistance={loadOhms}
      schX={10}
      schY={0}
      schRotation={270}
      schSheetName="Power"
    />,
    <trace from="V_IN.pin1" to="net.VIN" />,
    <trace from="V_IN.pin2" to="net.GND" />,
    <trace from="R_LOAD.pin1" to="net.VOUT" />,
    <trace from="R_LOAD.pin2" to="net.GND" />,
    <voltageprobe name="VIN" connectsTo="V_IN.pin1" referenceTo="V_IN.pin2" />,
    <voltageprobe
      name="VOUT"
      connectsTo="R_LOAD.pin1"
      referenceTo="R_LOAD.pin2"
    />,
    <analogsimulation
      name={name}
      duration={duration}
      timePerStep={timePerStep}
      spiceEngine="ngspice"
    />,
  )
}
