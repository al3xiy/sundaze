import { create } from "zustand"

export type ToastTone = "success" | "error" | "info"

export interface Toast {
  id: number
  message: string
  tone: ToastTone
}

interface ToastState {
  toasts: Toast[]
  push: (message: string, tone?: ToastTone) => void
  dismiss: (id: number) => void
}

let nextToastId = 0
const dismissTimers = new Map<number, number>()

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (message, tone = "info") => {
    const id = ++nextToastId
    set((state) => ({
      toasts: [...state.toasts.slice(-2), { id, message, tone }],
    }))

    const timeout = window.setTimeout(
      () => {
        dismissTimers.delete(id)
        get().dismiss(id)
      },
      tone === "error" ? 5000 : 3400
    )
    dismissTimers.set(id, timeout)
  },
  dismiss: (id) => {
    const timeout = dismissTimers.get(id)
    if (timeout !== undefined) {
      window.clearTimeout(timeout)
      dismissTimers.delete(id)
    }
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }))
  },
}))
