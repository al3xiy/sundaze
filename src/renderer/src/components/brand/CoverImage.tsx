import { useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

interface CoverImageProps {
  /** Cover URL from the library (`sundaze://cover/<songId>`) or null. */
  src: string | null
  alt: string
  className?: string
  imageClassName?: string
  fallback: ReactNode
}

/**
 * Renders an album cover image when one exists and falls back to generated
 * artwork otherwise (or if the image fails to load).
 */
export function CoverImage({
  src,
  alt,
  className,
  imageClassName,
  fallback,
}: CoverImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = src !== null && failedSrc !== src

  if (!showImage) {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className={cn("relative block overflow-hidden", className)}
      >
        {fallback}
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      onError={() => setFailedSrc(src)}
      className={cn(
        "block size-full object-cover select-none",
        className,
        imageClassName
      )}
    />
  )
}
