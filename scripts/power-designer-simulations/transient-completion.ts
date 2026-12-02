export function transientCompleted({
  rawEndSeconds,
  requestedEndSeconds,
  errors,
}: {
  rawEndSeconds: number | null
  requestedEndSeconds: number | null
  errors: string[]
}) {
  return (
    rawEndSeconds !== null &&
    requestedEndSeconds !== null &&
    Number.isFinite(rawEndSeconds) &&
    requestedEndSeconds > 0 &&
    rawEndSeconds >= requestedEndSeconds * (1 - 1e-6) &&
    !errors.some((line) =>
      /\bError\b|aborted|timestep too small|simulation interrupted/i.test(line),
    )
  )
}
