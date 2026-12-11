import type { CircuitJson, PcbBoard } from "circuit-json"
import { convertCircuitJsonToPcbStackupSvg } from "circuit-to-svg"
import { saveAs } from "file-saver"
import JSZip from "jszip"
import { convertSvgToPng } from "./convert-svg-to-png"
import { withDownloadToast } from "./download-toast"

interface StackupImageDownloadOptions {
  circuitJson: CircuitJson
  fileName: string
  format: "svg" | "png"
}

export const createStackupImageDownload = async ({
  circuitJson,
  fileName,
  format,
}: StackupImageDownloadOptions) => {
  const stackupBoardIds = new Set(
    circuitJson.flatMap((element) =>
      element.type === "pcb_stackup" ? [element.pcb_board_id] : [],
    ),
  )
  const boards = circuitJson.filter(
    (element): element is PcbBoard =>
      element.type === "pcb_board" && stackupBoardIds.has(element.pcb_board_id),
  )
  if (!boards.length) {
    throw new Error("No physical PCB stackups are available for this circuit.")
  }

  const zip = new JSZip()
  for (const board of boards) {
    const svg = convertCircuitJsonToPcbStackupSvg(circuitJson, {
      pcbBoardId: board.pcb_board_id,
      width: 1600,
    })
    const blob =
      format === "png"
        ? await convertSvgToPng(svg)
        : new Blob([svg], { type: "image/svg+xml" })
    const boardSuffix = boards.length > 1 ? `-${board.pcb_board_id}` : ""
    const imageFileName = `${fileName}${boardSuffix}-stackup.${format}`.replace(
      /[^a-zA-Z0-9_.-]+/g,
      "-",
    )
    if (boards.length === 1) return { blob, fileName: imageFileName }

    let uniqueFileName = imageFileName
    let duplicateIndex = 2
    while (zip.file(uniqueFileName)) {
      const baseName = imageFileName.slice(0, -(format.length + 1))
      uniqueFileName = `${baseName}-${duplicateIndex++}.${format}`
    }
    zip.file(uniqueFileName, await blob.arrayBuffer())
  }

  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" })
  const zipFileName = `${fileName}-stackups-${format}.zip`.replace(
    /[^a-zA-Z0-9_.-]+/g,
    "-",
  )
  return { blob, fileName: zipFileName }
}

export const downloadStackupImages = async (
  options: StackupImageDownloadOptions,
) => {
  const download = await withDownloadToast(
    `Preparing PCB stackup ${options.format.toUpperCase()} download...`,
    () => createStackupImageDownload(options),
  )
  saveAs(download.blob, download.fileName)
}
