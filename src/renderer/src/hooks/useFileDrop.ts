import { useEffect, useRef, useState } from "react"

import { useLibraryStore } from "@/stores/useLibraryStore"

function isFileDrag(event: DragEvent): boolean {
  const types = event.dataTransfer?.types
  return types ? Array.from(types).includes("Files") : false
}

/**
 * Handles dragging MP3 files or folders from the desktop onto the window.
 * Files are passed to the preload as DOM File objects; the preload resolves
 * their real paths with Electron's webUtils and the main process indexes them.
 */
export function useFileDrop(): boolean {
  const [isDragging, setIsDragging] = useState(false)
  const depthRef = useRef(0)

  useEffect(() => {
    const handleDragEnter = (event: DragEvent) => {
      if (!isFileDrag(event)) {
        return
      }
      event.preventDefault()
      depthRef.current += 1
      setIsDragging(true)
    }

    const handleDragOver = (event: DragEvent) => {
      if (!isFileDrag(event)) {
        return
      }
      event.preventDefault()
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "copy"
      }
    }

    const handleDragLeave = (event: DragEvent) => {
      if (!isFileDrag(event)) {
        return
      }
      depthRef.current = Math.max(0, depthRef.current - 1)
      if (depthRef.current === 0) {
        setIsDragging(false)
      }
    }

    const handleDrop = (event: DragEvent) => {
      if (!isFileDrag(event)) {
        return
      }
      event.preventDefault()
      depthRef.current = 0
      setIsDragging(false)

      const files = Array.from(event.dataTransfer?.files ?? [])
      if (files.length > 0) {
        void useLibraryStore.getState().importDropped(files)
      }
    }

    const handleDragEnd = () => {
      depthRef.current = 0
      setIsDragging(false)
    }

    window.addEventListener("dragenter", handleDragEnter)
    window.addEventListener("dragover", handleDragOver)
    window.addEventListener("dragleave", handleDragLeave)
    window.addEventListener("drop", handleDrop)
    window.addEventListener("dragend", handleDragEnd)

    return () => {
      window.removeEventListener("dragenter", handleDragEnter)
      window.removeEventListener("dragover", handleDragOver)
      window.removeEventListener("dragleave", handleDragLeave)
      window.removeEventListener("drop", handleDrop)
      window.removeEventListener("dragend", handleDragEnd)
    }
  }, [])

  return isDragging
}
