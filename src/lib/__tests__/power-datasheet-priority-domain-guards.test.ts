import { describe, expect, test } from "bun:test"
import {
  formatAttributeValue,
  formatCapability,
  getPinAttributes,
} from "../datasheet-pin-display"
import { getPackageDomainTargetInfo } from "../package-domain-target"
import { findMatchingPowerConfiguration } from "../power-designer/match-power-references"
import { findPriorityFilePath } from "../utils/findPriorityFilePath"

describe("findMatchingPowerConfiguration guards", () => {
  test("rejects invalid power requirements instead of matching a configuration", () => {
    const reference = {
      configurations: [
        {
          inputMinVolts: 4.5,
          inputMaxVolts: 18,
          outputVolts: 3.3,
          maxLoadAmps: 2,
        },
      ],
    }

    // Inverted input range and non-positive load current must never match
    expect(
      findMatchingPowerConfiguration({
        reference,
        requirements: {
          inputMinVolts: 12,
          inputMaxVolts: 5,
          outputVolts: 3.3,
          maxLoadAmps: 1,
        },
      }),
    ).toBeUndefined()

    expect(
      findMatchingPowerConfiguration({
        reference,
        requirements: {
          inputMinVolts: 5,
          inputMaxVolts: 12,
          outputVolts: 3.3,
          maxLoadAmps: -1,
        },
      }),
    ).toBeUndefined()
  })
})

describe("datasheet-pin-display guards", () => {
  test("ignores prototype keys in formatCapability and getPinAttributes and handles non-string array values", () => {
    expect(formatCapability("toString")).toBe("toString")
    expect(formatCapability("constructor")).toBe("constructor")

    expect(
      getPinAttributes({ pin_number: "toString", name: "X" } as any, {
        pin1: { isInput: true },
      }),
    ).toBeUndefined()

    expect(formatAttributeValue(["i2c_sda", 123])).toBe("I²C SDA, 123")
  })
})

describe("findPriorityFilePath guards", () => {
  test("ignores empty file paths in partial matching and trims whitespace-only priority paths", () => {
    const files = [{ file_path: "" }, { file_path: "index.tsx" }]
    expect(findPriorityFilePath(files, "missing.tsx")).toBe("index.tsx")
    expect(findPriorityFilePath(files, "   ")).toBe("index.tsx")
    expect(
      findPriorityFilePath(
        [{ file_path: "other.tsx" }, { file_path: "src/board.tsx" }],
        "./src/board.tsx",
      ),
    ).toBe("src/board.tsx")
  })
})

describe("getPackageDomainTargetInfo guards", () => {
  const baseDomain = {
    package_domain_id: "domain-1",
    points_to: "package_release",
    package_release_id: "toString",
    package_build_id: null,
    package_id: "pkg-1",
    tag: null,
    default_main_component_path: null,
    fully_qualified_domain_name: "pkg.tscircuit.app",
    created_at: new Date().toISOString(),
  } as any

  test("ignores prototype keys on releaseVersionById/buildById and trims blank tags", () => {
    expect(() =>
      getPackageDomainTargetInfo(baseDomain, {
        releaseVersionById: {},
      }),
    ).not.toThrow()
    expect(
      getPackageDomainTargetInfo(baseDomain, {
        releaseVersionById: {},
      }).description,
    ).toBe("Points to release toString.")

    const blankTag = getPackageDomainTargetInfo({
      ...baseDomain,
      points_to: "package_release_with_tag",
      tag: "   ",
    })
    expect(blankTag.badgeLabel).toBe("Tag")
    expect(blankTag.description).toBe("Points to releases selected by tag.")
  })
})
