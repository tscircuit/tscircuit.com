/** @jsxImportSource react */
import { Circuit } from "@tscircuit/core"
import type { Page } from "@playwright/test"
import { gzipSync } from "node:zlib"

export async function createSwitchSimulation() {
  const circuit = new Circuit()
  circuit.add(
    <board routingDisabled schMaxTraceDistance={10}>
      <voltagesource name="V1" voltage="5V" />
      <switch
        name="SW1"
        spst
        footprint="smdpushbutton"
        simSwitchFrequency="1kHz"
      />
      <trace from=".V1 > .terminal1" to=".SW1 > .pin1" />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        connections={{ pin1: ".SW1 > .pin2", pin2: ".V1 > .terminal2" }}
      />
      <voltageprobe name="VOUT" connectsTo=".R1 > .pin1" />
      <analogsimulation duration="4ms" timePerStep="10us" />
    </board>,
  )
  await circuit.renderUntilSettled()
  return circuit.getCircuitJson()
}

export async function mockSimulationPackage(
  page: Page,
  circuitJson: Awaited<ReturnType<typeof createSwitchSimulation>>,
) {
  const manifest = {
    version: 2,
    parameters: [],
    defaults: {},
    componentPartNumbers: [],
    bundlePath: "dist/preview/circuits.json.gz",
    variants: [
      {
        values: {},
        circuitJsonPath: "dist/index/circuit.json",
        glbPath: "dist/index/preview.glb",
      },
    ],
  }
  await page.route("**/package_files/list?*", (route) =>
    route.fulfill({
      json: {
        ok: true,
        package_files: [
          "dist/preview.json",
          manifest.bundlePath,
          manifest.variants[0].glbPath,
          manifest.variants[0].circuitJsonPath,
        ].map((file_path, index) => ({
          package_file_id: `simulation-${index}`,
          package_release_id: "package_release_3",
          file_path,
          created_at: "2026-01-01T00:00:00Z",
        })),
      },
    }),
  )
  await page.route(
    "**/package_files/get?package_file_id=simulation-0*",
    (route) =>
      route.fulfill({
        json: { package_file: { content_text: JSON.stringify(manifest) } },
      }),
  )
  await page.route(
    "**/package_files/download?package_file_id=simulation-1*",
    (route) =>
      route.fulfill({
        contentType: "application/gzip",
        body: gzipSync(
          JSON.stringify({
            [manifest.variants[0].circuitJsonPath]: circuitJson,
          }),
        ),
      }),
  )
}
