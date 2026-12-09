import { usePcbDownloadDialog } from "@/components/dialogs/pcb-download-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAxios } from "@/hooks/use-axios"
import { useCurrentPackageId } from "@/hooks/use-current-package-id"
import { useGlobalStore } from "@/hooks/use-global-store"
import { useApiBaseUrl } from "@/hooks/use-packages-base-api-url"
import { useUrlParams } from "@/hooks/use-url-params"
import { toast, useNotImplementedToast } from "@/hooks/use-toast"
import { downloadAssemblySvg } from "@/lib/download-fns/download-assembly-svg"
import { downloadAltiumFiles } from "@/lib/download-fns/download-altium-files"
import { downloadCircuitJson } from "@/lib/download-fns/download-circuit-json-fn"
import { ImageFormat } from "@/lib/download-fns/download-circuit-png"
import { downloadDsnFile } from "@/lib/download-fns/download-dsn-file-fn"
import { downloadDrawingImages } from "@/lib/download-fns/download-drawing-images"
import { downloadFabricationFiles } from "@/lib/download-fns/download-fabrication-files"
import { downloadGltfFromCircuitJson } from "@/lib/download-fns/download-gltf-from-circuit-json"
import { downloadKicadFiles } from "@/lib/download-fns/download-kicad-files"
import { downloadPinoutSvg } from "@/lib/download-fns/download-pinout-svg"
import { downloadPngImage } from "@/lib/download-fns/download-png-utils"
import { downloadReadableNetlist } from "@/lib/download-fns/download-readable-netlist"
import { downloadSchematicSvg } from "@/lib/download-fns/download-schematic-svg"
import { downloadSimpleRouteJson } from "@/lib/download-fns/download-simple-route-json"
import { downloadSpiceFile } from "@/lib/download-fns/download-spice-file"
import { downloadStepFile } from "@/lib/download-fns/download-step"
import { downloadStackupImages } from "@/lib/download-fns/download-stackup-images"
import { CubeIcon } from "@radix-ui/react-icons"
import { ExportAccessoryDialog } from "@tscircuit/runframe"
import { AnyCircuitElement } from "circuit-json"
import { ChevronDown, Download, Hammer, ImageIcon, Wrench } from "lucide-react"
import { useState } from "react"
import { useParams } from "wouter"

interface DownloadButtonAndMenuProps {
  className?: string
  unscopedName?: string
  author?: string
  hasCircuitJson?: boolean
  desiredImageType?: string
  offerMultipleImageFormats?: boolean
  circuitJson?: AnyCircuitElement[] | null
  fsMap?: Record<string, string>
}

export function DownloadButtonAndMenu({
  className,
  unscopedName,
  author,
  desiredImageType = "pcb",
  hasCircuitJson,
  offerMultipleImageFormats = false,
  circuitJson,
  fsMap,
}: DownloadButtonAndMenuProps) {
  const notImplemented = useNotImplementedToast()
  const { Dialog: PcbDownloadDialog, openDialog: openPcbDownloadDialog } =
    usePcbDownloadDialog()
  const axios = useAxios()
  const { packageId } = useCurrentPackageId()
  const { author: routeAuthor, packageName } = useParams()
  const { version, package_release_id: releaseId } = useUrlParams()
  const apiBaseUrl = useApiBaseUrl()
  const token = useGlobalStore((s) => s.session?.token)
  const modelAssetRequest = {
    apiBaseUrl,
    token,
    author: routeAuthor ?? author,
    packageName: packageName ?? unscopedName,
    version,
    releaseId,
    fsMap,
  }
  const [fetchedCircuitJson, setFetchedCircuitJson] = useState<
    AnyCircuitElement[] | null
  >(null)
  const [isFetchingCircuitJson, setIsFetchingCircuitJson] = useState(false)
  const [isDownloadingStep, setIsDownloadingStep] = useState(false)
  const [isAccessoryDialogOpen, setIsAccessoryDialogOpen] = useState(false)
  const [accessoryCircuitJson, setAccessoryCircuitJson] = useState<
    AnyCircuitElement[] | null
  >(null)
  const [isDownloadingDrawings, setIsDownloadingDrawings] = useState(false)
  const [isDownloadingStackups, setIsDownloadingStackups] = useState(false)

  const canDownload = Boolean(hasCircuitJson || circuitJson?.length)
  const availableCircuitJson = circuitJson?.length
    ? circuitJson
    : fetchedCircuitJson
  const hasDrawingPages = availableCircuitJson?.some(
    (element) => element.type === "drawing_page",
  )
  const hasStackups = availableCircuitJson?.some(
    (element) => element.type === "pcb_stackup",
  )

  const formatBadge = (
    label: string,
    colorClassName:
      | "bg-blue-500"
      | "bg-green-500"
      | "bg-purple-500"
      | "bg-orange-500"
      | "bg-emerald-500"
      | "bg-teal-600",
  ) => (
    <span
      className={`text-[0.6rem] ${colorClassName} opacity-80 text-white font-mono rounded-md px-1 text-center py-0.5 mr-1`}
    >
      {label}
    </span>
  )

  const getCircuitJson = async (): Promise<AnyCircuitElement[]> => {
    if (circuitJson && circuitJson.length) return circuitJson
    if (fetchedCircuitJson && fetchedCircuitJson.length)
      return fetchedCircuitJson
    setIsFetchingCircuitJson(true)
    try {
      const { data } = await axios.get("/package_files/get", {
        params: { package_id: packageId, file_path: "dist/circuit.json" },
      })
      const content = data?.package_file?.content_text
      if (!content) throw new Error("Circuit JSON not found")
      const parsed = JSON.parse(content)
      setFetchedCircuitJson(parsed)
      return parsed
    } catch (error: any) {
      toast({
        title: "Failed to fetch Circuit JSON",
        description: error?.message || error?.toString?.() || "Unknown error",
        variant: "destructive",
      })
      throw error
    } finally {
      setIsFetchingCircuitJson(false)
    }
  }

  const downloadModel = async (format: "glb" | "gltf") => {
    try {
      const cj = await getCircuitJson()
      await downloadGltfFromCircuitJson(cj, unscopedName || "circuit", {
        format,
        boardTextureResolution: 2048,
      })
    } catch (error: any) {
      toast({
        title:
          format === "gltf"
            ? "Error Downloading 3D Model (GLTF)"
            : "Error Downloading 3D Model",
        description: error.toString(),
        variant: "destructive",
      })
    }
  }

  const downloadImage = async (format: ImageFormat) => {
    await downloadPngImage({
      circuitJson: await getCircuitJson(),
      unscopedName,
      author,
      format,
    })
  }

  const downloadDefaultImage = async () => {
    const desiredImageFormat = [
      "pcb",
      "schematic",
      "assembly",
      "pinout",
      "3d",
    ].includes(desiredImageType)
      ? desiredImageType
      : "pcb"

    await downloadImage(desiredImageFormat as ImageFormat)
  }

  if (!canDownload) {
    return (
      <div className={className}>
        <Button
          disabled
          size="sm"
          className="shadow-none bg-muted text-muted-foreground border border-input cursor-not-allowed"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">Download</span>
          <ChevronDown className="h-4 w-4 ml-1" />
        </Button>
      </div>
    )
  }

  return (
    <div className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            className="bg-white shadow-none text-gray-900 hover:bg-gray-100 border border-gray-300 px-1 pl-2 select-none"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only">Download</span>
            <ChevronDown className="w-4 h-4 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="!z-[101]">
          <DropdownMenuItem
            className="text-xs"
            onSelect={async () => {
              const cj = await getCircuitJson()
              downloadCircuitJson(cj, unscopedName || "circuit" + ".json")
            }}
          >
            <Download className="mr-1 h-3 w-3" />
            <span className="flex-grow mr-6">Circuit JSON</span>
            {formatBadge("json", "bg-blue-500")}
          </DropdownMenuItem>

          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="text-xs">
              <ImageIcon className="mr-1 h-3 w-3" />
              Images
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-[14rem]">
              {!offerMultipleImageFormats && (
                <DropdownMenuItem
                  className="text-xs"
                  onClick={downloadDefaultImage}
                >
                  <Download className="mr-1 h-3 w-3" />
                  <span className="flex-grow mr-6">PNG</span>
                  {formatBadge("png", "bg-teal-600")}
                </DropdownMenuItem>
              )}
              {offerMultipleImageFormats && (
                <>
                  <DropdownMenuItem
                    className="text-xs"
                    onClick={() => downloadImage("schematic")}
                  >
                    <Download className="mr-1 h-3 w-3" />
                    <span className="flex-grow mr-6">Schematic PNG</span>
                    {formatBadge("png", "bg-teal-600")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-xs"
                    onClick={() => downloadImage("pcb")}
                  >
                    <Download className="mr-1 h-3 w-3" />
                    <span className="flex-grow mr-6">PCB PNG</span>
                    {formatBadge("png", "bg-teal-600")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-xs"
                    onClick={() => downloadImage("assembly")}
                  >
                    <Download className="mr-1 h-3 w-3" />
                    <span className="flex-grow mr-6">Assembly PNG</span>
                    {formatBadge("png", "bg-teal-600")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-xs"
                    onClick={() => downloadImage("pinout")}
                  >
                    <Download className="mr-1 h-3 w-3" />
                    <span className="flex-grow mr-6">Pinout PNG</span>
                    {formatBadge("png", "bg-teal-600")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-xs"
                    onClick={() => downloadImage("3d")}
                  >
                    <Download className="mr-1 h-3 w-3" />
                    <span className="flex-grow mr-6">3D PNG</span>
                    {formatBadge("png", "bg-teal-600")}
                  </DropdownMenuItem>
                </>
              )}
              {(["png", "svg"] as const).map((format) => (
                <DropdownMenuItem
                  key={format}
                  className="text-xs"
                  disabled={
                    isFetchingCircuitJson ||
                    isDownloadingDrawings ||
                    hasDrawingPages === false
                  }
                  onSelect={async () => {
                    setIsDownloadingDrawings(true)
                    try {
                      const circuitJson = await getCircuitJson().catch(
                        () => null,
                      )
                      if (!circuitJson) return
                      await downloadDrawingImages({
                        circuitJson,
                        fileName: unscopedName || "circuit",
                        format,
                      })
                    } catch (error) {
                      toast({
                        title: `Error Downloading Engineering Drawing ${format.toUpperCase()}`,
                        description:
                          error instanceof Error
                            ? error.message
                            : String(error),
                        variant: "destructive",
                      })
                    } finally {
                      setIsDownloadingDrawings(false)
                    }
                  }}
                >
                  <Download className="mr-1 h-3 w-3" />
                  <span className="flex-grow mr-6">
                    Engineering Drawing {format.toUpperCase()}
                  </span>
                  {formatBadge(
                    format,
                    format === "png" ? "bg-teal-600" : "bg-blue-500",
                  )}
                </DropdownMenuItem>
              ))}
              {(["png", "svg"] as const).map((format) => (
                <DropdownMenuItem
                  key={`stackup-${format}`}
                  className="text-xs"
                  disabled={
                    isFetchingCircuitJson ||
                    isDownloadingStackups ||
                    hasStackups === false
                  }
                  onSelect={async () => {
                    setIsDownloadingStackups(true)
                    try {
                      const circuitJson = await getCircuitJson().catch(
                        () => null,
                      )
                      if (!circuitJson) return
                      await downloadStackupImages({
                        circuitJson,
                        fileName: unscopedName || "circuit",
                        format,
                      })
                    } catch (error) {
                      toast({
                        title: `Error Downloading PCB Stackup ${format.toUpperCase()}`,
                        description:
                          error instanceof Error
                            ? error.message
                            : String(error),
                        variant: "destructive",
                      })
                    } finally {
                      setIsDownloadingStackups(false)
                    }
                  }}
                >
                  <Download className="mr-1 h-3 w-3" />
                  <span className="flex-grow mr-6">
                    PCB Stackup {format.toUpperCase()}
                  </span>
                  {formatBadge(
                    format,
                    format === "png" ? "bg-teal-600" : "bg-blue-500",
                  )}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem
                className="text-xs"
                onSelect={async () => {
                  const cj = await getCircuitJson()
                  downloadSchematicSvg(cj, unscopedName || "circuit")
                }}
              >
                <Download className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">Schematic SVG</span>
                {formatBadge("svg", "bg-blue-500")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs"
                onSelect={async () => {
                  const cj = await getCircuitJson()
                  downloadAssemblySvg(cj, unscopedName || "circuit")
                }}
              >
                <Download className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">Assembly SVG</span>
                {formatBadge("svg", "bg-blue-500")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs"
                onSelect={async () => {
                  const cj = await getCircuitJson()
                  downloadPinoutSvg(cj, unscopedName || "circuit")
                }}
              >
                <Download className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">Pinout SVG</span>
                {formatBadge("svg", "bg-blue-500")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs"
                onSelect={async () => {
                  const cj = await getCircuitJson()
                  setFetchedCircuitJson(cj)
                  openPcbDownloadDialog()
                }}
              >
                <Download className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">PCB SVG</span>
                {formatBadge("svg", "bg-blue-500")}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="text-xs">
              <CubeIcon className="mr-1 h-3 w-3" />
              3D Models
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-[14rem]">
              <DropdownMenuItem
                className="text-xs"
                onClick={() => downloadModel("glb")}
              >
                <CubeIcon className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">GLB</span>
                {formatBadge("glb", "bg-green-500")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs"
                onClick={() => downloadModel("gltf")}
              >
                <CubeIcon className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">GLTF</span>
                {formatBadge("gltf", "bg-green-500")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs"
                disabled={isFetchingCircuitJson || isDownloadingStep}
                onSelect={async () => {
                  setIsDownloadingStep(true)
                  try {
                    const cj = await getCircuitJson()
                    await downloadStepFile(
                      cj,
                      unscopedName || "circuit",
                      modelAssetRequest,
                    )
                  } catch (error) {
                    toast({
                      title: "Error Downloading STEP",
                      description:
                        error instanceof Error ? error.message : String(error),
                      variant: "destructive",
                    })
                  } finally {
                    setIsDownloadingStep(false)
                  }
                }}
              >
                <Download className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">STEP</span>
                {formatBadge("STEP", "bg-emerald-500")}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuItem
            className="text-xs"
            disabled={isFetchingCircuitJson}
            onSelect={async () => {
              try {
                const cj = await getCircuitJson()
                setAccessoryCircuitJson(cj)
                setIsAccessoryDialogOpen(true)
              } catch {
                // getCircuitJson displays the download error toast.
              }
            }}
          >
            <Wrench className="mr-1 h-3 w-3" />
            <span className="flex-grow mr-6">
              {isFetchingCircuitJson ? "Loading Accessories…" : "Accessory…"}
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-xs"
            onClick={async () => {
              const cj = await getCircuitJson()
              await downloadFabricationFiles({
                circuitJson: cj,
                snippetUnscopedName: unscopedName || "snippet",
              }).catch((error) => {
                console.error(error)
                console.log(error, error.stack)
                toast({
                  title: "Error Downloading Fabrication Files",
                  description: error.toString(),
                  variant: "destructive",
                })
              })
            }}
          >
            <Hammer className="mr-1 h-3 w-3" />
            <span className="flex-grow  mr-6">Fabrication Files</span>
            {formatBadge("gerber/pnp/bom/csv", "bg-purple-500")}
          </DropdownMenuItem>

          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="text-xs">
              <Download className="mr-1 h-3 w-3" />
              KiCad
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-[14rem]">
              <DropdownMenuItem
                className="text-xs"
                onClick={() => notImplemented("kicad footprint download")}
              >
                <Download className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">Footprint</span>
                {formatBadge("kicad_mod", "bg-orange-500")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs"
                onSelect={async () => {
                  const cj = await getCircuitJson()
                  await downloadKicadFiles(cj, unscopedName || "kicad_project")
                }}
              >
                <Download className="mr-1 h-3 w-3" />
                <span className="flex-grow mr-6">Project</span>
                {formatBadge("kicad_*.zip", "bg-orange-500")}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuItem
            className="text-xs"
            onSelect={async () => {
              const cj = await getCircuitJson().catch(() => null)
              if (!cj) return
              await downloadAltiumFiles(cj, unscopedName || "circuit").catch(
                (error) => {
                  toast({
                    title: "Error Downloading Altium Project",
                    description: String(error),
                    variant: "destructive",
                  })
                },
              )
            }}
          >
            <Download className="mr-1 h-3 w-3" />
            <span className="flex-grow mr-6">Altium Project</span>
            {formatBadge("zip", "bg-orange-500")}
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-xs"
            onSelect={async () => {
              const cj = await getCircuitJson()
              downloadDsnFile(cj, unscopedName || "circuit")
            }}
          >
            <Download className="mr-1 h-3 w-3" />
            <span className="flex-grow mr-6">Specctra DSN</span>
            {formatBadge("dsn", "bg-blue-500")}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs"
            onClick={async () => {
              const cj = await getCircuitJson()
              await downloadReadableNetlist(cj, unscopedName || "circuit")
            }}
          >
            <Download className="mr-1 h-3 w-3" />
            <span className="flex-grow mr-6">Readable Netlist</span>
            {formatBadge("txt", "bg-blue-500")}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs"
            onSelect={async () => {
              const cj = await getCircuitJson()
              await downloadSpiceFile(cj, unscopedName || "circuit")
            }}
          >
            <Download className="mr-1 h-3 w-3" />
            <span className="flex-grow mr-6">SPICE Netlist</span>
            {formatBadge("spice", "bg-blue-500")}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs"
            onSelect={async () => {
              const cj = await getCircuitJson()
              downloadSimpleRouteJson(cj, unscopedName || "circuit")
            }}
          >
            <Download className="mr-1 h-3 w-3" />
            <span className="flex-grow mr-6">Simple Route JSON</span>
            {formatBadge("json", "bg-blue-500")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <PcbDownloadDialog
        circuitJson={fetchedCircuitJson || circuitJson || []}
        fileName={unscopedName || "circuit"}
      />
      {accessoryCircuitJson && (
        <ExportAccessoryDialog
          open={isAccessoryDialogOpen}
          onOpenChange={setIsAccessoryDialogOpen}
          circuitJson={accessoryCircuitJson}
          projectName={unscopedName || "circuit"}
        />
      )}
    </div>
  )
}
