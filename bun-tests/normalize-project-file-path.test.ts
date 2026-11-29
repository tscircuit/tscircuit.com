import { expect, test } from "bun:test"
import {
  normalizeProjectFilePath,
  normalizeProjectFilePathAndValidate,
} from "../fake-snippets-api/utils/normalizeProjectFilePath"

test("normalizes Windows backslashes, repeated slashes, and leading ./ prefixes", () => {
  expect(normalizeProjectFilePath(".\\src\\\\index.ts\\")).toBe("src/index.ts")
  expect(normalizeProjectFilePath("///././src/index.ts")).toBe("src/index.ts")
})

test("rejects parent directory traversal segments including terminal ..", () => {
  expect(() => normalizeProjectFilePathAndValidate("../")).toThrow(
    "Parent directories are not allowed",
  )
  expect(() => normalizeProjectFilePathAndValidate("src/..")).toThrow(
    "Parent directories are not allowed",
  )
  expect(() => normalizeProjectFilePathAndValidate("..\\README.md")).toThrow(
    "Parent directories are not allowed",
  )
  expect(normalizeProjectFilePathAndValidate("src/my..board.tsx")).toBe(
    "src/my..board.tsx",
  )
})
