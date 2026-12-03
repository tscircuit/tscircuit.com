export type PowerRequirements = {
  inputMinVolts: number
  inputMaxVolts: number
  outputVolts: number
  maxLoadAmps: number
}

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

export function readPowerRequirements(published: Record<string, unknown>) {
  const requirements = {
    inputMinVolts: Number(published.inputMinVolts),
    inputMaxVolts: Number(published.inputMaxVolts),
    outputVolts: Number(published.outputVolts),
    maxLoadAmps: Number(published.maxLoadAmps),
  }
  if (
    Object.keys(requirements).some(
      (field) => typeof published[field] !== "number",
    )
  )
    throw new Error("Published electrical limits must be numbers")
  const error = validatePowerRequirements(requirements)
  if (error) throw new Error(error)
  return requirements
}
