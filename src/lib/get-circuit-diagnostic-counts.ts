// Match RunFrame's Errors tab, including legacy error_type/warning_type entries.
export function getCircuitDiagnosticCounts(circuitJson: unknown[] | null) {
  let warnings = 0
  let errors = 0
  for (const element of circuitJson ?? []) {
    if (!element || typeof element !== "object") continue
    const type =
      "type" in element && typeof element.type === "string" ? element.type : ""
    const warningType =
      "warning_type" in element && typeof element.warning_type === "string"
        ? element.warning_type
        : ""
    const errorType =
      "error_type" in element && typeof element.error_type === "string"
        ? element.error_type
        : ""
    if (warningType.length > 0 || type.includes("warning")) warnings++
    if (errorType.length > 0 || type.includes("error")) errors++
  }
  return { warnings, errors }
}
