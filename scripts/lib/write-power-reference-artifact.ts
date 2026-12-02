export type PowerReferenceArtifactContext = {
  outputRoot: string
  files: { file_path: string; package_file_id: string }[]
  digests: Record<string, string>
}
export const hashPowerReferenceArtifact = (contents: string | Uint8Array) =>
  new Bun.CryptoHasher("sha256").update(contents).digest("hex")

export async function writePowerReferenceArtifact(
  { path, contents }: { path: string; contents: string | Uint8Array },
  { outputRoot, files, digests }: PowerReferenceArtifactContext,
) {
  await Bun.write(`${outputRoot}/${path}`, contents)
  files.push({ file_path: path, package_file_id: path })
  digests[path] = hashPowerReferenceArtifact(contents)
}
