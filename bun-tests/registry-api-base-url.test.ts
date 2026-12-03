import { expect, test } from "bun:test"
import { getRegistryApiBaseUrl } from "../src/lib/get-registry-api-base-url"

test("production previews use the registry when no API override is configured", () => {
  expect(getRegistryApiBaseUrl({ isProduction: true })).toBe(
    "https://api.tscircuit.com",
  )
})

test("local and explicitly fake builds retain the local API", () => {
  expect(getRegistryApiBaseUrl({ isProduction: false })).toBe("/api")
  expect(getRegistryApiBaseUrl({ isProduction: true, useFakeApi: true })).toBe(
    "/api",
  )
})

test("an explicit API override takes precedence in every build mode", () => {
  for (const isProduction of [false, true])
    expect(
      getRegistryApiBaseUrl({
        configuredUrl: "https://registry.example.com",
        isProduction,
      }),
    ).toBe("https://registry.example.com")
})
