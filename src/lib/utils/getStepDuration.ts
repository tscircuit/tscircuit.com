export const getStepDuration = (
  started?: string | null,
  completed?: string | null,
) => {
  if (started && completed) {
    const startTime = new Date(started).getTime()
    const endTime = new Date(completed).getTime()
    if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) {
      return null
    }
    const duration = Math.max(0, Math.floor((endTime - startTime) / 1000))
    return `${duration}s`
  }
  return null
}
