import { test, expect } from "bun:test"
import { powerDesigns } from "../scripts/lib/power-reference-designs"
import { verifyPowerDesignModels } from "../scripts/lib/verify-power-design-models"
import type { AnyCircuitElement } from "circuit-json"
for (const design of powerDesigns)
  test(`${design.chip}: native CAD is preferred and schematics use an appropriately sized sheet`, async () => {
    const circuit: AnyCircuitElement[] = await Bun.file(
      `public/power-designer/${design.id}/circuit.json`,
    ).json()
    const models = circuit.filter((e) => e.type === "cad_component")
    expect(verifyPowerDesignModels(circuit)).toBe(models.length)
    for (const model of models) {
      const part = circuit.find(
        (e) =>
          e.type === "source_component" &&
          e.source_component_id === model.source_component_id,
      )
      if (part?.type !== "source_component")
        throw new Error("Model without source component")
      if (model.model_jscad)
        expect([
          "VLS3012CX-2R2M-1",
          "MSS1278-223MLD",
          "XEL4030-102MEC",
          "TPSV686M035R0150",
          "10TPB220M",
        ]).toContain(part.manufacturer_part_number!)
      else
        expect(
          Boolean(
            model.footprinter_string ||
              model.model_glb_url?.startsWith(
                "https://modelcdn.tscircuit.com/jscad_models/",
              ),
          ),
        ).toBe(true)
    }
    const sheet = circuit.find((e) => e.type === "schematic_sheet")!
    if (sheet.type !== "schematic_sheet") throw new Error("Missing sheet")
    expect(sheet.sheet_width).toBeLessThan(200)
    expect(sheet.sheet_height).toBeLessThan(150)
    expect(
      circuit.filter(
        (element) =>
          element.type === "schematic_element_outside_sheet_warning" ||
          element.type === "schematic_component_overlap_warning",
      ),
    ).toEqual([])
  })
