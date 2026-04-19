'use client'

interface ExportOptions {
  fileName?: string
  orientation?: 'portrait' | 'landscape'
  scale?: number
}

/**
 * Exports a DOM element to PDF using html2canvas and jsPDF.
 * Uses dynamic imports to optimize bundle size and ensures client-side execution.
 * @param element The DOM element to capture.
 * @param options Export options (fileName, orientation, scale).
 */
export const exportToPdf = async (
  element: HTMLElement | null,
  options: ExportOptions = {}
): Promise<void> => {
  if (!element) {
    console.error('Export error: Element not found')

    return
  }

  const {
    fileName = 'report.pdf',
    orientation = 'portrait',
    scale = 2
  } = options

  try {
    // Dynamic imports to keep initial bundle small
    const html2canvas = (await import('html2canvas')).default
    const { jsPDF } = await import('jspdf')

    // Capture the element as a canvas
    const canvas = await html2canvas(element, {
      scale: scale,
      useCORS: true,
      logging: false,
      allowTaint: true,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,

      // Critical for Arabic: prevent character-by-character rendering which breaks ligatures
      // @ts-ignore - letterRendering might not be in the latest types but helps with some browser versions
      letterRendering: false,
      onclone: (clonedDoc: Document) => {
        // Ensure the cloned document also has explicit font settings if needed
        const root = clonedDoc.getElementById('incident-report-root')

        if (root) {
          root.style.letterSpacing = 'normal'
          root.style.textRendering = 'optimizeLegibility'
        }
      }
    } as any)

    const imgData = canvas.toDataURL('image/png')

    // PDF dimensions in mm (A4)
    const pdfWidth = orientation === 'portrait' ? 210 : 297
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width

    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: 'a4'
    })

    // Add image to PDF - scaled to fit width
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)

    pdf.save(fileName)
  } catch (error) {
    console.error('Failed to export PDF:', error)
    throw error
  }
}
