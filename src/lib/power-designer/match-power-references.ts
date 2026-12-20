import {
  validatePowerRequirements,
  type PowerRequirements,
} from "./power-requirements"

export type PowerConfiguration = PowerRequirements & {
  circuitJsonPath?: string
}

export function matchPowerReferences<
  T extends { configurations: PowerConfiguration[] },
>({
  references,
  requirements,
}: {
  references: T[]
  requirements: PowerRequirements
}) {
  if (validatePowerRequirements(requirements)) return []
  return references.filter((reference) =>
    findMatchingPowerConfiguration({ reference, requirements }),
  )
}

export function findMatchingPowerConfiguration({
  reference,
  requirements,
}: {
  reference: { configurations: PowerConfiguration[] }
  requirements: PowerRequirements
}) {
  if (validatePowerRequirements(requirements)) return undefined
  return reference.configurations.find(
    (configuration) =>
      requirements.inputMinVolts >= configuration.inputMinVolts &&
      requirements.inputMaxVolts <= configuration.inputMaxVolts &&
      Math.abs(requirements.outputVolts - configuration.outputVolts) <= 1e-9 &&
      requirements.maxLoadAmps <= configuration.maxLoadAmps,
  )
}
