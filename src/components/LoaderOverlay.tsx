type LoaderOverlayProps = {
  visible: boolean
}

export function LoaderOverlay({ visible }: LoaderOverlayProps) {
  if (!visible) {
    return null
  }

  return (
    <div id="loaderWrapper">
      <div className="loader" />
    </div>
  )
}
