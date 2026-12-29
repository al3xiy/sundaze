import { cn } from "@/lib/utils"

const BAR_HEIGHTS = [55, 100, 70]

export function NowPlayingBars({
  playing,
  className,
}: {
  playing: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex h-3.5 items-end gap-[2.5px]", className)}
    >
      {BAR_HEIGHTS.map((height, index) => (
        <span
          key={index}
          className={cn(
            "w-[2px] origin-bottom rounded-full bg-sun",
            playing ? "eq-bar" : "opacity-50"
          )}
          style={{
            height: `${height}%`,
            animationDelay: `${index * 0.16}s`,
          }}
        />
      ))}
    </span>
  )
}
