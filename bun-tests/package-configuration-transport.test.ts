import { expect, test } from "bun:test"
import { gzipSync } from "node:zlib"
import {
  downloadPreviewCircuitBundle,
  type PreviewParameterManifest,
} from "../src/lib/package-preview-parameters"

const manifest: PreviewParameterManifest = {
  version: 2,
  parameters: [],
  defaults: {},
  componentPartNumbers: [],
  bundlePath: "dist/preview-circuits.json.gz",
  variants: [
    {
      values: {},
      circuitJsonPath: "dist/default/circuit.json",
      glbPath: "dist/default/3d.glb",
    },
  ],
}
const bundle = { "dist/default/circuit.json": [{ type: "pcb_board" }] }

for (const encoding of ["gzip", "decoded", "split-gzip"])
  test(`configuration bundle accepts ${encoding} response bytes`, async () => {
    const originalFetch = globalThis.fetch
    const bytes =
      encoding === "decoded"
        ? Buffer.from(JSON.stringify(bundle))
        : gzipSync(JSON.stringify(bundle))
    globalThis.fetch = Object.assign(
      async () =>
        new Response(
          encoding === "split-gzip"
            ? new ReadableStream({
                start(controller) {
                  controller.enqueue(bytes.subarray(0, 1))
                  controller.enqueue(bytes.subarray(1))
                  controller.close()
                },
              })
            : bytes,
        ),
      originalFetch,
    )
    try {
      const decoded = await downloadPreviewCircuitBundle({
        apiBaseUrl: "",
        packageFileId: "",
        artifactUrl: "/reference/bundle.gz",
        manifest,
      })
      expect(JSON.stringify(decoded)).toBe(JSON.stringify(bundle))
    } finally {
      globalThis.fetch = originalFetch
    }
  })

test("configuration bundle rejects a missing variant after HTTP decoding", async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = Object.assign(
    async () => new Response("{}"),
    originalFetch,
  )
  try {
    await expect(
      downloadPreviewCircuitBundle({
        apiBaseUrl: "",
        packageFileId: "",
        artifactUrl: "/reference/bundle.gz",
        manifest,
      }),
    ).rejects.toThrow("Invalid parameter circuit bundle")
  } finally {
    globalThis.fetch = originalFetch
  }
})
