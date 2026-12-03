import type { PowerReference, PowerRequirements } from "./schema"
export type { PowerRequirements } from "./schema"

export type PowerDesign = PowerRequirements & {
  id: string
  chip: string
  datasheetUrl: string
  sourceUrl: string
  repository?: { url: string; path: string }
}

export type PowerReferencePackage = PowerReference & { id: string }
