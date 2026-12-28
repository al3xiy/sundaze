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
      <span className="absolute inset-0 rounded-full border border-white/80 bg-white/45 shadow-[0_5px_12px_-7px_rgba(23,22,20,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]" />
      <span className="relative size-[15px] rounded-full bg-[radial-gradient(circle_at_32%_28%,#fff4dc_0%,#f6c47c_35%,#e79a4c_68%,#cf7638_100%)] shadow-[inset_0_-3px_5px_rgba(160,72,25,0.22),0_4px_9px_-4px_rgba(201,111,56,0.6)]" />
    </span>
  )
}
