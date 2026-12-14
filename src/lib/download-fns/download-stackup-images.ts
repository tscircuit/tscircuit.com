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
  const boards = circuitJson.filter(
    (element): element is PcbBoard =>
      element.type === "pcb_board" &&
      circuitJson.some(
        (stackup) =>
          stackup.type === "pcb_stackup" &&
          stackup.pcb_board_id === element.pcb_board_id,
      ),
  )
  if (!boards.length)
    throw new Error("No physical PCB stackup is available for this circuit.")

  const files = []
  const usedNames = new Set<string>()
  for (const board of boards) {
    const svg = convertCircuitJsonToPcbStackupSvg(circuitJson, {
      pcbBoardId: board.pcb_board_id,
    })
    const blob =
      format === "png"
        ? await convertSvgToPng(svg)
        : new Blob([svg], { type: "image/svg+xml" })
    const suffix = boards.length > 1 ? `-${board.pcb_board_id}` : ""
    const baseName = `${fileName}-stackup${suffix}`.replace(
      /[^a-zA-Z0-9_.-]+/g,
      "-",
    )
    let name = `${baseName}.${format}`
    let duplicate = 2
    while (usedNames.has(name)) name = `${baseName}-${duplicate++}.${format}`
    usedNames.add(name)
    files.push({ blob, fileName: name })
  }
  if (files.length === 1) return files[0]

  const zip = new JSZip()
  for (const file of files)
    zip.file(file.fileName, await file.blob.arrayBuffer())
  return {
    blob: await zip.generateAsync({ type: "blob", compression: "DEFLATE" }),
    fileName: `${fileName}-stackups-${format}.zip`.replace(
      /[^a-zA-Z0-9_.-]+/g,
      "-",
    ),
  }
}

export const downloadStackupImages = async (
  options: StackupImageDownloadOptions,
) => {
  const download = await withDownloadToast(
    `Preparing stackup ${options.format.toUpperCase()} download...`,
    () => createStackupImageDownload(options),
  )
  saveAs(download.blob, download.fileName)
}
