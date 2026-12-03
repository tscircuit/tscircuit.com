import jscad from "@jscad/modeling"
import { getJscadModelForFootprint } from "jscad-electronics/vanilla"
import type { AnyCircuitElement } from "circuit-json"
import { z } from "zod"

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
    if (component.type !== "cad_component") continue
    const modelUrl = component.model_glb_url
      ? new URL(component.model_glb_url)
      : undefined
    const native =
      component.footprinter_string ??
      (modelUrl?.hostname === "modelcdn.tscircuit.com" &&
      modelUrl.pathname.startsWith("/jscad_models/")
        ? decodeURIComponent(
            modelUrl.pathname
              .split("/")
              .at(-1)!
              .replace(/\.glb$/, ""),
          )
        : undefined)
    const plan = component.model_jscad
      ? bodyPlanSchema.parse(component.model_jscad)
      : undefined
    const geometries = native
      ? getJscadModelForFootprint(native, jscad)
          .geometries.flat(Infinity)
          .map((part) => part.geom)
      : plan
        ? [jscad.primitives.cuboid(plan.shape)]
        : []
    if (
      !geometries.length ||
      geometries.some((geometry) => {
        const volume = jscad.measurements.measureVolume(geometry)
        return !Number.isFinite(volume) || volume <= 0
      })
    )
      throw new Error(
        `${component.cad_component_id}: invalid or missing CAD geometry`,
      )
    modelsChecked += 1
  }
  return modelsChecked
}
