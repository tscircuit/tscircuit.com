import type {
  PowerReference,
  PowerRequirements,
} from "./power-reference-metadata-schema"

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

export function matchPowerReferences({
  references,
  requirements,
}: { references: PowerReference[]; requirements: PowerRequirements }) {
  if (validatePowerRequirements(requirements)) return []
  return references.filter((reference) =>
    findMatchingPowerConfiguration({ reference, requirements }),
  )
}

export function findMatchingPowerConfiguration({
  reference,
  requirements,
}: { reference: PowerReference; requirements: PowerRequirements }) {
  return reference.configurations.find(
    (configuration) =>
      requirements.inputMinVolts >= configuration.inputMinVolts &&
      requirements.inputMaxVolts <= configuration.inputMaxVolts &&
      Math.abs(requirements.outputVolts - configuration.outputVolts) <= 1e-9 &&
      requirements.maxLoadAmps <= configuration.maxLoadAmps,
  )
}
