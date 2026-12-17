import ap63203 from "./examples/ap63203.tsx?raw"
import lm2596 from "./examples/lm2596.tsx?raw"
import mcp1700 from "./examples/mcp1700.tsx?raw"
import tlv62569 from "./examples/tlv62569.tsx?raw"
import type { PowerConfiguration } from "./match-power-references"
import type { discoverPowerReferences } from "./discover-power-references"
import type { PowerRequirements } from "./power-requirements"

function example({
  chip,
  manufacturer,
  datasheetUrl,
  source,
  ...limits
}: PowerRequirements & {
  chip: string
  manufacturer: string
  datasheetUrl: string
  source: string
}) {
  const configurations: PowerConfiguration[] = [limits]
  return {
    name: `example:${chip.toLowerCase()}`,
    chip,
    manufacturer,
    datasheetUrl,
    source,
    ...limits,
    configurations,
  }
}

export const powerExamples = [
  example({
    chip: "LM2596",
    manufacturer: "Texas Instruments",
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/lm2596.pdf",
    source: lm2596,
    inputMinVolts: 10,
    inputMaxVolts: 14,
    outputVolts: 5,
    maxLoadAmps: 1,
  }),
  example({
    chip: "TLV62569",
    manufacturer: "Texas Instruments",
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/tlv62569.pdf",
    source: tlv62569,
    inputMinVolts: 4.5,
    inputMaxVolts: 5.5,
    outputVolts: 3.3,
    maxLoadAmps: 1,
  }),
  example({
    chip: "AP63203",
    manufacturer: "Diodes Incorporated",
    datasheetUrl:
      "https://www.diodes.com/assets/Datasheets/AP63200-AP63201-AP63203-AP63205.pdf",
    source: ap63203,
    inputMinVolts: 6,
    inputMaxVolts: 18,
    outputVolts: 3.3,
    maxLoadAmps: 1,
  }),
  example({
    chip: "MCP1700",
    manufacturer: "Microchip Technology",
    datasheetUrl:
      "https://ww1.microchip.com/downloads/en/DeviceDoc/MCP1700-Data-Sheet-20001826F.pdf",
    source: mcp1700,
    inputMinVolts: 3.8,
    inputMaxVolts: 5.5,
    outputVolts: 3.3,
    maxLoadAmps: 0.1,
  }),
]

export type PowerExample = (typeof powerExamples)[number]
export type PowerReference =
  | PowerExample
  | Awaited<ReturnType<typeof discoverPowerReferences>>[number]
