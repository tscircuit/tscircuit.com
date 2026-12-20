export const getReferenceDesignsUrl = (chipName: string) =>
  `/datasheets/${encodeURIComponent(chipName)}/reference-designs`

export const getReferenceDesignUrl = ({
  chipName,
  name,
}: { chipName: string; name: string }) => {
  const encodedPath = name
    .trim()
    .replaceAll("\\", "/")
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/")
  return encodedPath
    ? `${getReferenceDesignsUrl(chipName)}/${encodedPath}`
    : getReferenceDesignsUrl(chipName)
}
