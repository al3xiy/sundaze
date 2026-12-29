import { useEffect } from "react"

import { useSettingsStore } from "@/stores/useSettingsStore"

/**
 * Drives the 10-minute theme rotation. Uses a one-second heartbeat so it can
 * recover gracefully after sleep/wake or a throttled background timer.
 */
export function useThemeScheduler(): void {
  useEffect(() => {
    useSettingsStore.getState().tick()
    const interval = window.setInterval(() => {
      useSettingsStore.getState().tick()
    }, 1000)

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        useSettingsStore.getState().tick()
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [])
}
