import { cn } from "@/lib/utils"

export function SunMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-7 shrink-0 place-items-center",
        className
      )}
    >
      <span className="absolute inset-0 rounded-full border border-[var(--glass-border)] bg-card/50 shadow-[0_5px_12px_-7px_rgba(0,0,0,0.5),inset_0_1px_0_var(--glass-highlight)]" />
      <span className="sun-mark-disc relative size-[15px] rounded-full" />
    </span>
  )
}
