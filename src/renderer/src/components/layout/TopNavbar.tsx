import { useEffect, useState } from "react"
import {
  RiCheckboxBlankLine,
  RiCloseLine,
  RiFileCopyLine,
  RiSearchLine,
  RiSubtractLine,
} from "@remixicon/react"

import { SunMark } from "@/components/brand/SunMark"
import { cn } from "@/lib/utils"
import { useUiStore } from "@/stores/useUiStore"

const WINDOW_BUTTON =
  "inline-flex size-9 items-center justify-center rounded-xl text-muted-ink transition-colors duration-200 outline-none hover:bg-ink/[0.08] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"

export function TopNavbar() {
  const openSearch = useUiStore((state) => state.openSearch)
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    let active = true
    const controls = window.sundaze.windowControls

    void controls
      .isMaximized()
      .then((value) => {
        if (active) {
          setIsMaximized(value)
        }
      })
      .catch(() => {
        // Native window state is best-effort; the buttons still work.
      })

    const unsubscribe = controls.onMaximizedChange((value) => {
      setIsMaximized(value)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const handleMinimize = () => {
    void window.sundaze.windowControls.minimize()
  }

  const handleToggleMaximize = () => {
    void window.sundaze.windowControls
      .toggleMaximize()
      .then((value) => {
        if (typeof value === "boolean") {
          setIsMaximized(value)
        }
      })
      .catch(() => {
        // Ignore transient window-manager failures.
      })
  }

  const handleClose = () => {
    void window.sundaze.windowControls.close()
  }

  return (
    <header className="titlebar-drag relative z-40 flex h-[56px] shrink-0 items-center justify-between gap-4 border-b border-line bg-background/65 pr-2 pl-5 backdrop-blur-2xl">
      <div className="flex shrink-0 items-center gap-3 select-none">
        <SunMark />
        <span className="font-display text-[21px] leading-none font-light tracking-[-0.025em] text-ink">
          Sundaze
        </span>
      </div>

      <div className="titlebar-no-drag flex min-w-0 flex-1 items-center justify-end gap-2">
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search music"
          title="Search music (Ctrl + K)"
          className="group inline-flex h-9 items-center gap-2.5 rounded-full border border-line bg-card/55 px-4 text-[12.5px] font-light tracking-[0.01em] text-muted-ink transition-all duration-300 ease-silk outline-none hover:bg-card hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RiSearchLine
            aria-hidden="true"
            className="size-4 text-faint transition-colors duration-300 group-hover:text-ink"
          />
          <span className="hidden md:inline">Search music…</span>
          <kbd className="hidden items-center rounded-md border border-line bg-background/50 px-1.5 py-0.5 text-[9px] font-medium tracking-[0.1em] text-faint uppercase md:inline-flex">
            Ctrl K
          </kbd>
        </button>

        <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleMinimize}
            aria-label="Minimize window"
            title="Minimize"
            className={WINDOW_BUTTON}
          >
            <RiSubtractLine aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleMaximize}
            aria-label={isMaximized ? "Restore window" : "Maximize window"}
            title={isMaximized ? "Restore" : "Maximize"}
            className={WINDOW_BUTTON}
          >
            {isMaximized ? (
              <RiFileCopyLine aria-hidden="true" className="size-[14px]" />
            ) : (
              <RiCheckboxBlankLine aria-hidden="true" className="size-[15px]" />
            )}
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close window"
            title="Close"
            className={cn(
              WINDOW_BUTTON,
              "hover:bg-destructive hover:text-destructive-foreground"
            )}
          >
            <RiCloseLine aria-hidden="true" className="size-[17px]" />
          </button>
        </div>
      </div>
    </header>
  )
}
