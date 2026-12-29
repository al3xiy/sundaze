import { useEffect } from "react"

import { usePlayerStore } from "@/stores/usePlayerStore"
import { useUiStore } from "@/stores/useUiStore"

const SEEK_STEP_SECONDS = 5
const VOLUME_STEP = 0.05

function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  if (target.isContentEditable) {
    return true
  }

  const tagName = target.tagName
  if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") {
    return true
  }

  return target.closest("[contenteditable='true'], [role='textbox']") !== null
}

function hasOpenOverlay(target: EventTarget | null): boolean {
  if (
    target instanceof HTMLElement &&
    target.closest("[role='dialog'], [role='menu'], [role='listbox']")
  ) {
    return true
  }

  return (
    document.querySelector(
      "[role='dialog'][data-state='open'], [role='menu'][data-state='open'], [role='listbox'][data-state='open']"
    ) !== null
  )
}

/**
 * In-window keyboard shortcuts:
 *   Space            play / pause
 *   ← / →            seek back / forward 5 seconds
 *   Ctrl + ← / →     previous / next song
 *   ↑ / ↓            volume up / down
 *   Ctrl + K         open search
 *
 * Ignored while typing in any text field, and while dialogs or menus are open.
 */
export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) {
        return
      }
      if (event.metaKey || event.altKey) {
        return
      }
      if (isTextEntryTarget(event.target) || hasOpenOverlay(event.target)) {
        return
      }

      const player = usePlayerStore.getState()

      if (event.ctrlKey) {
        if (event.key.toLowerCase() === "k") {
          event.preventDefault()
          if (!event.repeat) {
            useUiStore.getState().openSearch()
          }
          return
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault()
          if (event.repeat) {
            return
          }
          if (event.key === "ArrowLeft") {
            player.previous()
          } else {
            player.next()
          }
        }
        return
      }

      if (event.shiftKey) {
        return
      }

      if (event.code === "Space" || event.key === " ") {
        event.preventDefault()
        if (!event.repeat) {
          player.togglePlay()
        }
        return
      }

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault()
          player.seekBy(-SEEK_STEP_SECONDS)
          break
        case "ArrowRight":
          event.preventDefault()
          player.seekBy(SEEK_STEP_SECONDS)
          break
        case "ArrowUp":
          event.preventDefault()
          player.adjustVolume(VOLUME_STEP)
          break
        case "ArrowDown":
          event.preventDefault()
          player.adjustVolume(-VOLUME_STEP)
          break
        default:
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])
}
