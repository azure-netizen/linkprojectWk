import React, { useEffect, useRef, useState, useMemo } from 'react'
import { CircularProgress } from '@mui/material'
import * as pdfjsLib from 'pdfjs-dist'
import 'pdfjs-dist/build/pdf.worker.min.mjs'

/* ================= TYPES ================= */

interface PdfItem {
  ttsam_id: string
  sessionAttachmentType: string
  globalFilePath?: string
  globalWysiwagText?: string
}

interface PdfViewerProps {
  pdf: PdfItem[]
}


/* ================= COMPONENT ================= */

const PdfViewer: React.FC<PdfViewerProps> = ({ pdf }) => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const pdfItem = useMemo(() => pdf?.[0] ?? null, [pdf])

  const fileUrl = useMemo(() => {
    if (!pdfItem) return null

    return pdfItem.sessionAttachmentType === '2'
      ? pdfItem.globalFilePath ?? null
      : pdfItem.globalWysiwagText ?? null
  }, [pdfItem])

  useEffect(() => {
    console.log("PDF ITEM:", pdfItem)
    console.log("FILE URL:", fileUrl)
  }, [pdfItem, fileUrl])

  useEffect(() => {
    if (!fileUrl || !containerRef.current) return

    let isMounted = true

    const loadPdf = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument(fileUrl)
        const pdfDocument = await loadingTask.promise

        if (!isMounted) return

        const container = containerRef.current!
        container.innerHTML = ''

        for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
          const page = await pdfDocument.getPage(pageNum)
          const viewport = page.getViewport({ scale: 1.5 })

          const canvas = document.createElement('canvas')
          const context = canvas.getContext('2d')

          if (!context) continue

          canvas.height = viewport.height
          canvas.width = viewport.width

          await page.render({
            canvasContext: context,
            viewport,
          }).promise

          container.appendChild(canvas)
        }

        setLoading(false)
      } catch (err: any) {
        setError('Failed to load PDF')
        setLoading(false)
      }
    }

    loadPdf()

    return () => {
      isMounted = false
    }
  }, [fileUrl])

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <CircularProgress />
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center text-red-500">
        {error}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-screen w-full overflow-auto bg-gray-100 p-4"
    />
  )
}

export default React.memo(PdfViewer)