import { powerDesigns } from "./lib/power-reference-designs"
import { buildPowerReferencePackage } from "./lib/build-power-reference-package"

const packages = []
for (const design of powerDesigns)
  packages.push(await buildPowerReferencePackage(design))
await Bun.write(
  "public/power-designer/catalog.json",
  `${JSON.stringify({ version: 1, packages }, null, 2)}\n`,
)
