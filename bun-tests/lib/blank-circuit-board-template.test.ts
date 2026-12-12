import { expect, test } from "bun:test"
import {
  getSnippetTemplate,
  templateCatalogue,
} from "@/lib/get-snippet-template"

test("New Board opens a blank board with a single resistor and capacitor", () => {
  const newBoard = templateCatalogue.find((t) => t.name === "New Board")
  expect(newBoard?.templateKey).toBe("blank-circuit-board")

  const template = getSnippetTemplate(newBoard!.templateKey)
  expect(template.type).toBe("board")
  expect(Object.keys(template.fsMap)).toEqual(["index.tsx"])

  const code = template.fsMap["index.tsx"]
  expect(code).toContain("<board")
  expect(code).toContain('name="R1"')
  expect(code).toContain('name="C1"')
  expect(code).not.toContain("import ")
})
