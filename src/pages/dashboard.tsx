import React from "react"
import PdfViewer from "../components/PdfViewer"
import OutSidePPTViewer from "../components/OutsidePptView"

interface DashboardProps {
  selectedContent: any
}

const Dashboard: React.FC<DashboardProps> = ({ selectedContent }) => {
  if (!selectedContent) return null

  const filePath =
    selectedContent.globalWysiwagText ||
    selectedContent.globalFilePath ||
    ""

  const isPdf = filePath.toLowerCase().includes(".pdf")
  const isPpt =
    filePath.toLowerCase().includes(".ppt") ||
    filePath.toLowerCase().includes(".pptx")

  return (
    <div className="h-screen w-full">
      {isPdf && <PdfViewer pdf={[selectedContent]} />}
      {isPpt && <OutSidePPTViewer ppt={[selectedContent]} />}
    </div>
  )
}

export default Dashboard