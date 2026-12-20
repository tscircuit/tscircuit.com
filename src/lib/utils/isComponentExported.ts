export const isComponentExported = (code: string) => {
  if (
    /\bexport\s+(?:async\s+)?function\s+\w+/.test(code) ||
    /\bexport\s+const\s+\w+(?:\s*:\s*[^=\n]+)?\s*=/.test(code) ||
    /\bexport\s+default\s+(?:async\s+)?function\s*\w*\s*\(/.test(code) ||
    /\bexport\s+default\s+(?:async\s+)?\(.*?\)\s*=>/.test(code) ||
    /\bexport\s+default\s+\w+/.test(code)
  ) {
    return true
  }

  for (const match of code.matchAll(/\bexport\s*\{([^}]*)\}/g)) {
    const specifiers = match[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    if (specifiers.some((s) => !/^type\s+/.test(s))) {
      return true
    }
  }

  return false
}
