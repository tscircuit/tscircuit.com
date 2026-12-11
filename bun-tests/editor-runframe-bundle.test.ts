import { expect, test } from "bun:test"
import { fileURLToPath } from "node:url"

test("the editor Runframe entry resolves its browser dependencies", async () => {
  const result = await Bun.build({
    entrypoints: [
      fileURLToPath(
        new URL("../src/components/SuspenseRunFrame.tsx", import.meta.url),
      ),
    ],
    target: "browser",
    write: false,
    external: ["@resvg/resvg-js", "@resvg/resvg-js-darwin-arm64"],
  })

  expect(result.success, result.logs.map(String).join("\n")).toBe(true)
}, 30_000)
