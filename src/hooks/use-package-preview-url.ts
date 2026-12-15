import { useEffect, useState } from "react"
import { useGlobalStore } from "@/hooks/use-global-store"
import { useApiBaseUrl } from "@/hooks/use-packages-base-api-url"
import {
  getPrivatePreviewUrl,
  type PreviewVisibility,
} from "@/lib/private-preview-url"

export function usePackagePreviewUrl(src?: string, pkg?: PreviewVisibility) {
  const session = useGlobalStore((state) => state.session)
  const apiBaseUrl = useApiBaseUrl()
  const url =
    session && typeof window !== "undefined"
      ? getPrivatePreviewUrl(src, pkg, apiBaseUrl, window.location.origin)
      : undefined
  const [image, setImage] = useState<{
    url: string
    sessionId: string
    data: string
  }>()

  useEffect(() => {
    setImage(undefined)
    if (!session || !url) return

    const controller = new AbortController()
    const reader = new FileReader()
    const show = (data: string) => {
      if (!controller.signal.aborted) {
        setImage({ url, sessionId: session.session_id, data })
      }
    }
    // Data URLs keep an opened SVG isolated from the site's origin.
    reader.onload = () => show(String(reader.result))
    reader.onerror = () => show(url)
    fetch(url, {
      headers: { Authorization: `Bearer ${session.token}` },
      redirect: "error",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Preview unavailable")
        const blob = await response.blob()
        if (!blob.type.startsWith("image/")) throw new Error("Invalid preview")
        if (!controller.signal.aborted) reader.readAsDataURL(blob)
      })
      // Let the existing image error handlers render their normal fallback.
      .catch(() => show(url))

    return () => {
      controller.abort()
      reader.abort()
    }
  }, [session, url])

  if (!url) return src
  return image?.url === url && image.sessionId === session?.session_id
    ? image.data
    : undefined
}
