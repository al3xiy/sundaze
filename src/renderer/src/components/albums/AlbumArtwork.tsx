import { CoverImage } from "@/components/brand/CoverImage"
import type { Album } from "@/lib/albums"
import { cn } from "@/lib/utils"

export function AlbumArtwork({
  album,
  variant = "card",
  className,
}: {
  album: Album
  variant?: "card" | "header"
  className?: string
}) {
  const initial = album.title.trim().charAt(0).toUpperCase() || "♪"
  const isHeader = variant === "header"

  const generatedCover = (
    <span className="album-cover absolute inset-0 block">
      <span
        className={cn(
          "absolute rounded-full border border-ink/15",
          isHeader ? "inset-[9%]" : "inset-[8%]"
        )}
      />
      <span
        className={cn(
          "absolute rounded-full border border-ink/10",
          isHeader ? "inset-[20%]" : "inset-[19%]"
        )}
      />

      <span
        className={cn(
          "sun-disc absolute rounded-full",
          isHeader
            ? "top-[11%] right-[11%] size-[17%]"
            : "top-[10%] right-[10%] size-[17%]"
        )}
      />

      <span
        className={cn(
          "absolute left-[9%] font-display leading-none font-extralight tracking-[-0.055em] text-ink/90 select-none",
          isHeader ? "bottom-[7%] text-[44px]" : "bottom-[8%] text-[60px]"
        )}
      >
        {initial}
      </span>

      <span
        className={cn(
          "absolute right-[10%] bottom-[9%] rounded-full border border-line bg-card/65 px-2.5 py-1 text-[9px] font-medium tracking-[0.2em] text-muted-ink uppercase backdrop-blur-sm",
          isHeader && "hidden"
        )}
      >
        {album.trackCount} {album.trackCount === 1 ? "track" : "tracks"}
      </span>
    </span>
  )

  return (
    <div
      className={cn(
        "relative aspect-square w-full shrink-0 overflow-hidden border border-[var(--glass-border)] bg-card/50 shadow-[inset_0_1px_0_var(--glass-highlight),0_26px_48px_-32px_rgba(0,0,0,0.6)]",
        isHeader ? "rounded-[26px]" : "rounded-[22px]",
        className
      )}
    >
      <CoverImage
        src={album.coverUrl}
        alt={`${album.title} cover`}
        className="absolute inset-0 size-full"
        imageClassName="object-cover"
        fallback={generatedCover}
      />
    </div>
  )
}
