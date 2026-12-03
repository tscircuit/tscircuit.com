import type {
  PowerDesign,
  PowerReferencePackage,
  PowerRequirements,
} from "./catalog"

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

export function matchPowerReferencePackages({
  packages,
  requirements,
}: { packages: PowerReferencePackage[]; requirements: PowerRequirements }) {
  return packages.flatMap((pkg) => {
    const match = matchPowerDesigns({
      designs: pkg.configurations.map((configuration) => ({
        ...pkg,
        ...configuration,
      })),
      requirements,
    })[0]
    return match ? [match] : []
  })
}

export function matchPowerDesigns<T extends PowerDesign>({
  designs,
  requirements,
}: { designs: T[]; requirements: PowerRequirements }) {
  if (validatePowerRequirements(requirements)) return []
  return designs.filter(
    (design) =>
      requirements.inputMinVolts >= design.inputMinVolts &&
      requirements.inputMaxVolts <= design.inputMaxVolts &&
      Math.abs(requirements.outputVolts - design.outputVolts) <= 1e-9 &&
      requirements.maxLoadAmps <= design.maxLoadAmps,
  )
}
