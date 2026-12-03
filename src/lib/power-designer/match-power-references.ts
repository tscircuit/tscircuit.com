import type { discoverPowerReferences } from "./discover-power-references"
import {
  validatePowerRequirements,
  type PowerRequirements,
} from "./power-requirements"

export function matchPowerReferences({
  references,
  requirements,
}: {
  references: Awaited<ReturnType<typeof discoverPowerReferences>>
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
  reference: Awaited<ReturnType<typeof discoverPowerReferences>>[number]
  requirements: PowerRequirements
}) {
  return reference.configurations.find(
    (configuration) =>
      requirements.inputMinVolts >= configuration.inputMinVolts &&
      requirements.inputMaxVolts <= configuration.inputMaxVolts &&
      Math.abs(requirements.outputVolts - configuration.outputVolts) <= 1e-9 &&
      requirements.maxLoadAmps <= configuration.maxLoadAmps,
  )
}
