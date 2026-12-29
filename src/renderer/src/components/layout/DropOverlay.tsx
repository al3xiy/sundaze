import { RiLoader4Line, RiUploadCloud2Line } from "@remixicon/react"

export function DropOverlay({ importing }: { importing: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-drop-in pointer-events-none fixed inset-0 z-[110] flex items-center justify-center bg-bone/70 p-8 backdrop-blur-md"
    >
      <div className="relative flex w-full max-w-[520px] flex-col items-center overflow-hidden rounded-[36px] border border-white/85 bg-white/85 px-10 py-12 text-center shadow-[0_50px_100px_-40px_rgba(23,22,20,0.42),inset_0_1px_0_rgba(255,255,255,0.95)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 size-[360px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(244,207,151,0.32)_0%,rgba(244,207,151,0)_65%)]"
        />

        <div
          aria-hidden="true"
          className="relative grid size-[92px] shrink-0 place-items-center"
        >
          <div className="absolute inset-0 rounded-full border border-white/85 bg-white/60 shadow-[0_24px_50px_-32px_rgba(23,22,20,0.35),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-sm" />
          <div className="absolute inset-[8px] rounded-full border border-ink/[0.045]" />
          <div className="animate-sun relative grid size-[58px] place-items-center rounded-full bg-[radial-gradient(circle_at_32%_26%,#fff4dc_0%,#f6c47c_35%,#e79a4c_68%,#cf7638_100%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-10px_16px_rgba(160,72,25,0.22),0_20px_30px_-14px_rgba(201,111,56,0.6)]">
            {importing ? (
              <RiLoader4Line
                aria-hidden="true"
                className="size-6 animate-spin text-white"
              />
            ) : (
              <RiUploadCloud2Line
                aria-hidden="true"
                className="size-6 text-white"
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
