export function isUuid(value: string): boolean {
  if (typeof value !== "string") return false
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(value) || /^package_release_[a-zA-Z0-9_-]+$/.test(value)
}
