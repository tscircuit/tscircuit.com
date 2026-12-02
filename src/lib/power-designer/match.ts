import type { PowerDesign, PowerRequirements } from "./catalog"

export function validatePowerRequirements(requirements: PowerRequirements) {
  if (
    [
      requirements.inputMinVolts,
      requirements.inputMaxVolts,
      requirements.outputVolts,
      requirements.maxLoadAmps,
    ].some((quantity) => !Number.isFinite(quantity) || quantity <= 0)
  )
    return "Enter a positive number in every field."
  if (requirements.inputMinVolts > requirements.inputMaxVolts)
    return "Input minimum must be less than or equal to input maximum."
  return null
}

export function getPowerDesignMismatches({
  design,
  requirements,
}: { design: PowerDesign; requirements: PowerRequirements }) {
  const reasons: string[] = []
  if (
    requirements.inputMinVolts < design.inputMinVolts ||
    requirements.inputMaxVolts > design.inputMaxVolts
  )
    reasons.push(
      `Input must stay within ${design.inputMinVolts}–${design.inputMaxVolts} V.`,
    )
  if (Math.abs(requirements.outputVolts - design.outputVolts) > 1e-9)
    reasons.push(
      `This circuit has a fixed nominal ${design.outputVolts} V output.`,
    )
  if (requirements.maxLoadAmps > design.maxLoadAmps)
    reasons.push(
      `Requested load exceeds this example's ${design.maxLoadAmps} A envelope.`,
    )
  return reasons
}

export function matchPowerDesigns({
  designs,
  requirements,
}: { designs: PowerDesign[]; requirements: PowerRequirements }) {
  if (validatePowerRequirements(requirements)) return []
  return designs.filter(
    (design) => !getPowerDesignMismatches({ design, requirements }).length,
  )
}
