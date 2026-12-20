// Base64 encoding and decoding functions
export function base64ToBytes(base64: string): Uint8Array {
  const normalized = base64
    .replace(/\s+/g, "")
    .replace(/-/g, "+")
    .replace(/_/g, "/")
  const remainder = normalized.length % 4
  const padded =
    remainder === 0 ? normalized : normalized + "=".repeat(4 - remainder)
  const binString = atob(padded)
  return Uint8Array.from(binString, (m) => m.codePointAt(0)!)
}
