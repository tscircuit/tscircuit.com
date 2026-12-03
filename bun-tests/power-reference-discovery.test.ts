import { expect, test } from "bun:test"
import {
  discoverPowerReferences,
  type RegistryRequest,
} from "../src/lib/power-designer/discover"
import { powerReferenceMetadataSchema } from "../src/lib/power-designer/schema"
import { matchPowerReferencePackages } from "../src/lib/power-designer/match"

const released = "11111111-1111-4111-8111-111111111111"
const newer = "22222222-2222-4222-8222-222222222222"
const limits = {
  inputMinVolts: 4,
  inputMaxVolts: 12,
  outputVolts: 3.3,
  maxLoadAmps: 1,
}
const metadata = {
  version: 1,
  chip: "EXAMPLE-REGULATOR",
  ...limits,
  datasheetUrl: "https://example.com/datasheet.pdf",
  sourceUrl: "https://example.com/reference",
  configurations: [
    {
      ...limits,
      values: { outputVoltage: 3.3 },
      circuitJsonPath: "dist/3v3/circuit.json",
    },
  ],
}

test("discovers arbitrary registry package names and uses verified built releases", async () => {
  const name = `another-publisher/board-${crypto.randomUUID()}`
  const requests: string[] = []
  const request: RegistryRequest = async ({ route, body, searchParams }) => {
    requests.push(route)
    if (route === "packages/search") {
      expect(body).toEqual({ query: "power reference" })
      return {
        packages: [
          {
            name,
            last_built_release_id: released,
            is_public: true,
            is_private: false,
            is_unlisted: false,
          },
          {
            name: "private/part",
            last_built_release_id: released,
            is_public: true,
            is_private: true,
            is_unlisted: false,
          },
          {
            name: "hidden/part",
            last_built_release_id: released,
            is_public: true,
            is_private: false,
            is_unlisted: true,
          },
          {
            name: "unbuilt/part",
            is_public: true,
            is_private: false,
            is_unlisted: false,
          },
        ],
      }
    }
    if (route === "package_files/get") {
      expect(searchParams?.package_release_id).toBe(released)
      return { package_file: { content_text: JSON.stringify(metadata) } }
    }
    return { reference_designs: [{ name, package_release_id: released }] }
  }
  const references = await discoverPowerReferences({
    request,
    isNotFound: () => false,
  })
  expect(references.map((reference) => reference.name)).toEqual([name])
  expect(
    requests.filter((route) => route === "package_files/get"),
  ).toHaveLength(1)
  const packages = references.map((reference) => ({
    ...reference,
    id: reference.name,
  }))
  expect(
    matchPowerReferencePackages({ packages, requirements: limits }),
  ).toHaveLength(1)
  expect(
    matchPowerReferencePackages({
      packages,
      requirements: { ...limits, maxLoadAmps: 1.001 },
    }),
  ).toEqual([])
})

test("reloads metadata when the reference association advances to a new built release", async () => {
  const name = "publisher/newly-published"
  const request: RegistryRequest = async ({ route, searchParams }) => {
    if (route === "packages/search")
      return {
        packages: [
          {
            name,
            last_built_release_id: released,
            is_public: true,
            is_private: false,
            is_unlisted: false,
          },
        ],
      }
    if (route === "datasheets/list_reference_designs")
      return { reference_designs: [{ name, package_release_id: newer }] }
    const updated = searchParams?.package_release_id === newer
    return {
      package_file: {
        content_text: JSON.stringify({
          ...metadata,
          configurations: metadata.configurations.map((configuration) => ({
            ...configuration,
            maxLoadAmps: updated ? 0.5 : 1,
          })),
        }),
      },
    }
  }
  const references = await discoverPowerReferences({
    request,
    isNotFound: () => false,
  })
  expect(references[0].releaseId).toBe(newer)
  expect(references[0].configurations[0].maxLoadAmps).toBe(0.5)
})

test("chip discovery uses reference associations without a search list", async () => {
  const request: RegistryRequest = async ({ route }) => {
    expect(route).not.toBe("packages/search")
    return route === "datasheets/list_reference_designs"
      ? {
          reference_designs: [
            { name: "publisher/arbitrary-name", package_release_id: released },
          ],
        }
      : { package_file: { content_text: JSON.stringify(metadata) } }
  }
  expect(
    await discoverPowerReferences({
      request,
      chip: metadata.chip,
      isNotFound: () => false,
    }),
  ).toHaveLength(1)
})

test("registry errors and malformed metadata cannot become a successful no-match", async () => {
  await expect(
    discoverPowerReferences({
      request: async () => {
        throw new Error("Registry unavailable")
      },
      isNotFound: () => false,
    }),
  ).rejects.toThrow("Registry unavailable")
  expect(() =>
    powerReferenceMetadataSchema.parse({
      ...metadata,
      datasheetUrl: "javascript:alert(1)",
    }),
  ).toThrow()
  expect(() =>
    powerReferenceMetadataSchema.parse({
      ...metadata,
      configurations: [
        {
          ...metadata.configurations[0],
          circuitJsonPath: "dist/a/../circuit.json",
        },
      ],
    }),
  ).toThrow()
})
