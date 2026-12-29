import { RiLoader4Line, RiUploadCloud2Line } from "@remixicon/react"

export function DropOverlay({ importing }: { importing: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-drop-in pointer-events-none fixed inset-0 z-[110] flex items-center justify-center bg-background/70 p-8 backdrop-blur-md"
    >
      <div className="relative flex w-full max-w-[520px] flex-col items-center overflow-hidden rounded-[36px] border border-line bg-popover/90 px-10 py-12 text-center shadow-[0_50px_100px_-40px_rgba(0,0,0,0.5),inset_0_1px_0_var(--glass-highlight)]">
        <div
          aria-hidden="true"
          className="empty-glow pointer-events-none absolute -top-24 left-1/2 size-[360px] -translate-x-1/2 rounded-full"
        />

        <div
          aria-hidden="true"
          className="relative grid size-[92px] shrink-0 place-items-center"
        >
          <div className="absolute inset-0 rounded-full border border-[var(--glass-border)] bg-card/55 shadow-[0_24px_50px_-32px_rgba(0,0,0,0.4),inset_0_1px_0_var(--glass-highlight)] backdrop-blur-sm" />
          <div className="absolute inset-[8px] rounded-full border border-ink/[0.06]" />
          <div className="sun-disc animate-sun relative grid size-[58px] place-items-center rounded-full">
            {importing ? (
              <RiLoader4Line
                aria-hidden="true"
                className="size-6 animate-spin text-primary-foreground"
              />
            ) : (
              <RiUploadCloud2Line
                aria-hidden="true"
                className="size-6 text-primary-foreground"
              />
            )}
          </div>
        </div>

        <h2 className="relative mt-6 font-display text-[34px] leading-none font-extralight tracking-[-0.035em] text-ink">
          {importing ? "Adding your music…" : "Drop to upload music."}
        </h2>
        <p className="relative mt-3 max-w-[350px] text-[13px] leading-[1.7] font-light tracking-[0.005em] text-muted-ink">
          {importing
            ? "Reading tags and settling everything into your library."
            : "Release your MP3 files or a folder here. Songs stay where they live on your computer — nothing is copied or sent anywhere."}
        </p>
      </div>
    </div>
  )
}
