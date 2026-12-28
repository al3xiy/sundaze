import {
  RiCheckLine,
  RiErrorWarningLine,
  RiInformationLine,
} from "@remixicon/react"

import { cn } from "@/lib/utils"
import { useToastStore, type ToastTone } from "@/stores/useToastStore"

const TONE_ICON: Record<ToastTone, typeof RiCheckLine> = {
  success: RiCheckLine,
  error: RiErrorWarningLine,
  info: RiInformationLine,
}

const TONE_ICON_CLASS: Record<ToastTone, string> = {
  success: "text-sage",
  error: "text-destructive",
  info: "text-muted-ink",
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-[64px] left-1/2 z-[120] flex w-full max-w-[min(92vw,540px)] -translate-x-1/2 flex-col items-center gap-2"
    >
      {toasts.map((toast) => {
        const Icon = TONE_ICON[toast.tone]
        return (
          <div
            key={toast.id}
            role="status"
            title={toast.message}
            className="animate-toast-in flex max-w-full items-center gap-2.5 rounded-full border border-white/80 bg-white/90 px-5 py-2.5 text-[12.5px] font-light tracking-[0.01em] text-ink shadow-[0_18px_40px_-22px_rgba(23,22,20,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl"
          >
            <Icon
              aria-hidden="true"
              className={cn("size-4 shrink-0", TONE_ICON_CLASS[toast.tone])}
            />
            <span className="truncate">{toast.message}</span>
          </div>
        )
      })}
    </div>
  )
}
