import { blankCircuitBoardTemplate } from "@/lib/templates/blank-circuit-board-template"
import { blankPackageTemplate } from "@/lib/templates/blank-package-template"
import { esp32BoardTemplate } from "@/lib/templates/esp32-board-template"
import { analogSimulationTemplate } from "@/lib/templates/analog-simulation-template"
import { blinkingLedBoardTemplate } from "@/lib/templates/blinking-led-board-template"
import { usbCLedFlashlightTemplate } from "@/lib/templates/usb-c-led-flashlight-template"

// Used in quick start and header dropdown
export const templateCatalogue = [
  {
    name: "New Board",
    templateKey: "blank-circuit-board",
    badgeColor: "bg-blue-500",
    type: "board",
  },
  {
    name: "New Chip Component",
    templateKey: "blank-chip-component",
    badgeColor: "bg-green-500",
    type: "package",
  },
  {
    name: "New Simulation",
    templateKey: "analog-simulation",
    badgeColor: "bg-orange-500",
    type: "board",
  },
] as const

type SnippetTemplate = { fsMap: Record<string, string>; type: string }

const templateMap: Record<string, SnippetTemplate> = {
  "blank-circuit-board": blankCircuitBoardTemplate,
  "esp32-wifi-sounder": esp32BoardTemplate,
  "blank-chip-component": blankPackageTemplate,
  "analog-simulation": analogSimulationTemplate,
  "blinking-led-board": blinkingLedBoardTemplate,
  "usb-c-led-flashlight": usbCLedFlashlightTemplate,
}

export const getSnippetTemplate = (
  template: string | undefined,
): SnippetTemplate => {
  if (template && templateMap[template]) {
    return templateMap[template]
  }
  return esp32BoardTemplate
}
