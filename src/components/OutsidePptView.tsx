import React, { useContext, useEffect, useMemo, useState } from 'react'
import { CircularProgress } from '@mui/material'
import { TranslationContext } from '../context/TranslationContext'

/* ================= TYPES ================= */

interface PptItem {
  ttsam_id: string
  sessionAttachmentType: string
  globalFilePath?: string
  globalWysiwagText?: string
  content_language?: string
}

interface OutSidePPTViewerProps {
  ppt: PptItem[]
}

/* ================= COMPONENT ================= */

const OutSidePPTViewer: React.FC<OutSidePPTViewerProps> = ({ ppt }) => {
    const context = useContext(TranslationContext);

    if (!context) {
      throw new Error("TranslationContext must be used within Provider");
    }
    
    const { language } = context;
  const [fileUrl, setFileUrl] = useState<string | null>(null)

  const pptItem = useMemo(() => ppt?.[0] ?? null, [ppt])

  useEffect(() => {
    if (!pptItem) return

    const url =
      pptItem.sessionAttachmentType === '2'
        ? pptItem.globalFilePath ?? null
        : pptItem.globalWysiwagText ?? null

    setFileUrl(url)
  }, [pptItem, language])

  if (!fileUrl) {
    return (
      <div className="h-screen flex items-center justify-center">
        <CircularProgress />
      </div>
    )
  }

  return (
    <div className="h-screen w-full">
      <iframe
        title="PPT Viewer"
        src={`https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fileUrl)}`}
        className="w-full h-full"
        frameBorder="0"
      />
    </div>
  )
}

export default React.memo(OutSidePPTViewer)