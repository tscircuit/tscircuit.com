export type PowerRequirements = {
  inputMinVolts: number
  inputMaxVolts: number
  outputVolts: number
  maxLoadAmps: number
}

export type PowerDesign = PowerRequirements & {
  id: string
  chip: string
  datasheetUrl: string
  sourceUrl: string
  repository?: { url: string; path: string }
}

export type PowerReferenceConfiguration = PowerRequirements & {
  values: Record<string, number | string | boolean>
  circuitJsonPath: string
  sourcePath?: string
}
export type PowerReferencePackage = PowerDesign & {
  name: string
  /** Only present on reproducible build fixtures, never on registry results. */
  rootUrl?: string
  releaseId: string
  configurations: PowerReferenceConfiguration[]
}
