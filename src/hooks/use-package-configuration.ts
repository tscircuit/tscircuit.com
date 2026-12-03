import {
  loadPackageConfigurationSnapshot,
  type PackageConfigurationArtifactSource,
} from "@/lib/package-configuration-artifacts"
import { downloadPackagePreviewGlb } from "@/lib/package-preview-glb"
import {
  downloadPreviewCircuitBundle,
  findParameterVariantByPath,
} from "@/lib/package-preview-parameters"
import type { PackagePreviewSelection } from "@/lib/package-preview-selection"
import { useEffect, useState } from "react"
import { useQuery } from "react-query"
import { useGlobalStore } from "./use-global-store"
import { usePackageByName } from "./use-package-by-package-name"
import { usePackageFiles } from "./use-package-files"
import { usePackagePreviewManifest } from "./use-package-preview-parameters"
import { usePackageRelease } from "./use-package-release"
import { useApiBaseUrl } from "./use-packages-base-api-url"

export function usePackageConfiguration({
  name,
  selection,
  artifactSource,
}: {
  name: string
  selection: PackagePreviewSelection
  artifactSource?: PackageConfigurationArtifactSource
}) {
  const local = useQuery(
    [
      "packageConfigurationSnapshot",
      artifactSource?.rootUrl,
      artifactSource?.releaseId,
    ],
    ({ signal }) => loadPackageConfigurationSnapshot(artifactSource!, signal),
    {
      enabled: Boolean(artifactSource),
      staleTime: Infinity,
      retry: false,
      refetchOnWindowFocus: false,
    },
  )
  const pkg = usePackageByName(artifactSource ? null : name)
  const [snapshot, setSnapshot] = useState<{
    name: string
    releaseId: string
  }>()
  const builtReleaseId =
    pkg.data?.last_built_release_id ?? pkg.data?.latest_package_release_id
  useEffect(() => {
    if (builtReleaseId && snapshot?.name !== name)
      setSnapshot({ name, releaseId: builtReleaseId })
  }, [name, builtReleaseId, snapshot?.name])
  const releaseId =
    artifactSource?.releaseId ||
    selection.release ||
    (snapshot?.name === name ? snapshot.releaseId : builtReleaseId) ||
    undefined
  const release = usePackageRelease(
    !artifactSource && releaseId ? { package_release_id: releaseId } : null,
    { refetchOnMount: false },
  )
  const publishedFiles = usePackageFiles(
    artifactSource ? undefined : releaseId,
    { refetchOnMount: false },
  )
  const files = artifactSource ? local.data?.files : publishedFiles.data
  const manifestQuery = usePackagePreviewManifest({
    releaseId: artifactSource ? undefined : releaseId,
    files: artifactSource ? undefined : files,
  })
  const manifest = artifactSource ? local.data?.manifest : manifestQuery.data
  const variant = manifest
    ? findParameterVariantByPath(manifest, selection.file)
    : undefined
  const apiBaseUrl = useApiBaseUrl()
  const token = useGlobalStore((s) => s.session?.token)
  const view = selection.view ?? "schematic"

  const circuits = useQuery(
    [
      "packageConfigurationCircuits",
      artifactSource?.rootUrl,
      releaseId,
      apiBaseUrl,
      token,
    ],
    async ({ signal }) => {
      const file = files!.find((f) => f.file_path === manifest!.bundlePath)!
      return downloadPreviewCircuitBundle({
        apiBaseUrl,
        packageFileId: file.package_file_id,
        token,
        signal,
        manifest: manifest!,
        artifactUrl: artifactSource
          ? `${artifactSource.rootUrl}/${file.file_path}`
          : undefined,
      })
    },
    {
      enabled: Boolean(manifest),
      retry: false,
      staleTime: Infinity,
      refetchOnWindowFocus: false,
    },
  )
  const models = useQuery(
    [
      "packageConfigurationModels",
      artifactSource?.rootUrl,
      releaseId,
      apiBaseUrl,
      token,
    ],
    async ({ signal }) => {
      const buffers: Record<string, ArrayBuffer> = {}
      const pending = [
        ...new Set(manifest!.variants.map((state) => state.glbPath)),
      ]
      await Promise.all(
        Array.from({ length: Math.min(3, pending.length) }, async () => {
          while (pending.length) {
            const path = pending.shift()!
            const file = files!.find((f) => f.file_path === path)!
            const buffer = await downloadPackagePreviewGlb({
              apiBaseUrl,
              packageFileId: file.package_file_id,
              token,
              signal,
              artifactUrl: artifactSource
                ? `${artifactSource.rootUrl}/${file.file_path}`
                : undefined,
            })
            buffers[file.package_file_id] = buffer
          }
        }),
      )
      return buffers
    },
    {
      enabled: Boolean(manifest && circuits.data && view === "3d"),
      retry: false,
      staleTime: Infinity,
      refetchOnWindowFocus: false,
    },
  )

  const sources = useQuery(
    ["packageConfigurationSources", artifactSource?.rootUrl, releaseId],
    async ({ signal }) =>
      Object.fromEntries(
        await Promise.all(
          Object.entries(local.data!.sources).map(
            async ([path, sourcePath]) => {
              const response = await fetch(
                `${artifactSource!.rootUrl}/${sourcePath}`,
                { signal },
              )
              if (!response.ok) throw new Error("Unable to load configured TSX")
              return [path, await response.text()]
            },
          ),
        ),
      ),
    {
      enabled: Boolean(artifactSource && local.data),
      staleTime: Infinity,
      retry: false,
      refetchOnWindowFocus: false,
    },
  )
  const hasManifest = files?.some((f) => f.file_path === "dist/preview.json")
  const metadataReady = artifactSource
    ? Boolean(local.data)
    : Boolean(pkg.data && release.data && files && (!hasManifest || manifest))
  const mismatchedRelease =
    pkg.data && release.data && pkg.data.package_id !== release.data.package_id
  const error =
    pkg.error ||
    release.error ||
    publishedFiles.error ||
    local.error ||
    sources.error ||
    manifestQuery.error ||
    circuits.error ||
    (view === "3d" && models.error) ||
    (!artifactSource && pkg.data && !releaseId
      ? new Error("This package has no built release.")
      : null) ||
    (mismatchedRelease
      ? new Error("This release does not belong to the selected package.")
      : null)
  const circuitReady =
    metadataReady &&
    (!artifactSource || Boolean(sources.data)) &&
    (!manifest || Boolean(circuits.data))
  const ready =
    circuitReady && (!manifest || view !== "3d" || Boolean(models.data))
  return {
    name,
    selection,
    view,
    releaseId,
    manifest,
    variant,
    packageInfo: pkg.data,
    source: variant ? sources.data?.[variant.circuitJsonPath] : undefined,
    sourcePath: variant
      ? local.data?.sources[variant.circuitJsonPath]
      : undefined,
    packageRelease: release.data,
    packageError: pkg.error || release.error,
    files,
    ready,
    circuitReady,
    metadataReady,
    error,
    circuitBundle: circuits.data,
    circuitJson: variant ? circuits.data?.[variant.circuitJsonPath] : undefined,
    scope: {
      releaseId: artifactSource ? undefined : releaseId,
      usePublishedArtifacts: metadataReady && !hasManifest,
      previewFilePath: variant?.circuitJsonPath ?? selection.file,
      circuitJson: variant
        ? (circuits.data?.[variant.circuitJsonPath] ?? null)
        : null,
      glb: models.data?.[
        files?.find((f) => f.file_path === variant?.glbPath)?.package_file_id ??
          ""
      ],
    },
    retry: () => {
      if (pkg.error) void pkg.refetch()
      if (release.error) void release.refetch()
      if (publishedFiles.error) void publishedFiles.refetch()
      if (local.error) void local.refetch()
      if (sources.error) void sources.refetch()
      if (manifestQuery.error) void manifestQuery.refetch()
      if (circuits.error) void circuits.refetch()
      if (models.error) void models.refetch()
    },
  }
}
