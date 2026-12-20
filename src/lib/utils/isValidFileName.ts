export const isValidFileName = (name: string) => {
  const invalidChars = /[<>:"\\|?*\u0000-\u001f\u007f]/

  if (name.length === 0) return false
  if (invalidChars.test(name)) return false

  const normalized = name.startsWith("/") ? name.slice(1) : name
  if (normalized.length === 0) return false

  const pathParts = normalized.split("/")

  for (const part of pathParts) {
    if (part === "") return false
    if (part === "." || part === "..") return false
    if (part.startsWith(" ") || part.endsWith(" ")) return false
    if (part.includes("\\")) return false
  }

  return true
}
