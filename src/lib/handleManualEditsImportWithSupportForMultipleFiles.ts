export const handleManualEditsImportWithSupportForMultipleFiles = (
  files: Record<string, string>,
  updateFileContent: (filename: string, content: string) => void,
  entrypointFileName: string = "index.tsx",
  toast: (options: {
    title: string
    description: string
    variant?: "default" | "destructive"
  }) => void,
) => {
  try {
    let currentContent = files[entrypointFileName]
    if (typeof currentContent !== "string") {
      toast({
        title: "Import Error",
        description: `Entrypoint file "${entrypointFileName}" was not found.`,
        variant: "destructive",
      })
      return
    }
    const importRegex =
      /import\s+(?:\*\s+as\s+)?([a-zA-Z_$][\w$]*)\s+from\s+["']\.\/manual-edits\.json["'];?/
    const match = importRegex.exec(currentContent)
    const importVariableName = match ? match[1] : "manualEdits"

    if (!match) {
      currentContent = `import ${importVariableName} from "./manual-edits.json";\n${currentContent}`
    }

    const addManualEditsProp = (tag: string) =>
      tag.includes(`manualEdits={${importVariableName}}`)
        ? tag
        : tag.replace(/\s*(\/?)>$/, (_m, slash: string) =>
            slash
              ? ` manualEdits={${importVariableName}} />`
              : ` manualEdits={${importVariableName}}>`,
          )

    const boardRegex = /<board\b[^>]*>/gi
    const groupSubcircuitRegex = /<group\b[^>]*\bsubcircuit\b[^>]*>/gi

    let modifiedContent = currentContent.replace(boardRegex, addManualEditsProp)

    modifiedContent = modifiedContent.replace(
      groupSubcircuitRegex,
      addManualEditsProp,
    )

    if (modifiedContent === currentContent) {
      toast({
        title: "No Manual Edits Applied",
        description:
          "No applicable <board> or <group subcircuit> tags were found to apply manual edits.",
        variant: "destructive",
      })
      return
    }

    updateFileContent(entrypointFileName, modifiedContent)

    toast({
      title: "Manual Edits Imported",
      description: "Successfully imported and applied manual edits.",
      variant: "default",
    })
  } catch (error) {
    console.log(error)
    toast({
      title: "Import Error",
      description:
        error instanceof Error
          ? error.message
          : "Failed to import manual edits. Please check the file and apply manually.",
      variant: "destructive",
    })
  }
}
