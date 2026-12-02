import jscad from "@jscad/modeling"
import type { AnyCircuitElement } from "circuit-json"
import { z } from "zod"

// These authored body envelopes use a deliberately small subset of the viewer's plan format.
const bodyPlanSchema = z.object({
  type: z.literal("colorize"),
  color: z.tuple([z.number(), z.number(), z.number()]),
  shape: z.object({
    type: z.literal("cuboid"),
    size: z.tuple([
      z.number().positive(),
      z.number().positive(),
      z.number().positive(),
    ]),
    center: z.tuple([z.number(), z.number(), z.number()]),
  }),
})

export function verifyPowerDesignModels(circuitJson: AnyCircuitElement[]) {
  let modelsChecked = 0
  for (const component of circuitJson) {
    if (component.type !== "cad_component" || !component.model_jscad) continue
    const plan = bodyPlanSchema.parse(component.model_jscad)
    const geometry = jscad.colors.colorize(
      plan.color,
      jscad.primitives.cuboid(plan.shape),
    )
    const volume = jscad.measurements.measureVolume(geometry)
    if (!Number.isFinite(volume) || volume <= 0)
      throw new Error(`${component.cad_component_id}: invalid body geometry`)
    modelsChecked += 1
  }
  return modelsChecked
}
