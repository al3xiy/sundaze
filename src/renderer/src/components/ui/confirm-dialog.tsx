import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getErrorMessage } from "@/lib/format"
import { useToastStore } from "@/stores/useToastStore"
import { useUiStore, type ConfirmRequest } from "@/stores/useUiStore"

export function ConfirmDialog() {
  const request = useUiStore((state) => state.confirmDialog)
  if (!request) {
    return null
  }
  return (
    <ConfirmDialogContent
      key={`${request.title}::${request.description}`}
      request={request}
    />
  )
}

function ConfirmDialogContent({ request }: { request: ConfirmRequest }) {
  const closeConfirm = useUiStore((state) => state.closeConfirm)
  const push = useToastStore((state) => state.push)
  const [submitting, setSubmitting] = useState(false)

  const handleConfirm = async () => {
    if (submitting) {
      return
    }
    setSubmitting(true)
    try {
      await request.onConfirm()
      closeConfirm()
    } catch (error) {
      push(getErrorMessage(error), "error")
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) {
          closeConfirm()
        }
      }}
    >
      <DialogContent>
        <DialogHeader className="pr-8">
          <DialogTitle>{request.title}</DialogTitle>
          <DialogDescription>{request.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={closeConfirm}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={submitting}
            className="bg-destructive text-destructive-foreground shadow-[0_1px_1px_rgba(0,0,0,0.12),0_14px_30px_-18px_rgba(0,0,0,0.55)] hover:brightness-105 focus-visible:ring-destructive/25"
          >
            {submitting ? "Removing…" : (request.confirmLabel ?? "Remove")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
