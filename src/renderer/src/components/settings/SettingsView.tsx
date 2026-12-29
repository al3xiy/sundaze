import { useEffect, useState } from "react"
import { RiArrowRightSLine, RiCheckLine, RiRefreshLine } from "@remixicon/react"

import { Switch } from "@/components/ui/switch"
import { getNextTheme, getThemeById, THEMES, type AppTheme } from "@/lib/themes"
import { cn } from "@/lib/utils"
import { THEME_ROTATION_MS, useSettingsStore } from "@/stores/useSettingsStore"
import { useToastStore } from "@/stores/useToastStore"

function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(interval)
  }, [intervalMs])
  return now
}

function formatCountdown(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

function ThemeSwatches({
  theme,
  className,
}: {
  theme: AppTheme
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex items-center gap-1.5", className)}
    >
      {theme.colors.map((color, index) => (
        <span
          key={color.hex}
          className={cn(
            "size-3 rounded-full border border-black/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]",
            index === 2 &&
              "ring-2 ring-ink/30 ring-offset-2 ring-offset-background"
          )}
          style={{ backgroundColor: color.hex }}
        />
      ))}
    </span>
  )
}

function ThemeCard({
  theme,
  index,
  isActive,
  locked,
  onSelect,
}: {
  theme: AppTheme
  index: number
  isActive: boolean
  locked: boolean
  onSelect: (theme: AppTheme) => void
}) {
  const accent = theme.colors[2]

  return (
    <button
      type="button"
      onClick={() => onSelect(theme)}
      aria-pressed={isActive}
      aria-disabled={locked && !isActive}
      title={
        locked && !isActive
          ? "Turn off auto-switch to choose a theme"
          : `Use ${theme.name}`
      }
      className={cn(
        "group relative flex w-full flex-col gap-4 overflow-hidden rounded-[24px] border p-4 text-left transition-all duration-300 ease-silk outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isActive
          ? "border-primary/70 bg-card/80 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.55)]"
          : locked
            ? "cursor-not-allowed border-line bg-card/30 opacity-55"
            : "border-line bg-card/50 hover:-translate-y-0.5 hover:border-ink/20 hover:bg-card/80 hover:shadow-[0_18px_40px_-30px_rgba(0,0,0,0.45)]"
      )}
    >
      <span className="flex items-center gap-2" aria-hidden="true">
        {theme.colors.map((color, colorIndex) => (
          <span
            key={color.hex}
            title={`${color.name} · ${color.hex}`}
            className={cn(
              "h-12 flex-1 rounded-[14px] border border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]",
              colorIndex === 2 && "ring-1 ring-ink/15"
            )}
            style={{ backgroundColor: color.hex }}
          />
        ))}
      </span>

      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-[9.5px] font-medium tracking-[0.22em] text-faint uppercase">
            <span className="tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="size-0.5 rounded-full bg-faint" />
            <span>{theme.mode}</span>
          </span>
          <span
            title={theme.name}
            className="mt-1.5 line-clamp-2 block font-display text-[18px] leading-[1.15] font-light tracking-[-0.015em] text-ink"
          >
            {theme.name}
          </span>
          <span className="mt-1 block truncate text-[10.5px] font-light tracking-[0.02em] text-muted-ink">
            Contrast · {accent.name}{" "}
            <span className="text-faint">{accent.hex}</span>
          </span>
        </span>

        {isActive ? (
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_14px_-8px_rgba(0,0,0,0.6)]">
            <RiCheckLine aria-hidden="true" className="size-4" />
          </span>
        ) : null}
      </span>
    </button>
  )
}

export function SettingsView() {
  const themeId = useSettingsStore((state) => state.themeId)
  const autoCycle = useSettingsStore((state) => state.autoCycle)
  const nextSwitchAt = useSettingsStore((state) => state.nextSwitchAt)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const setAutoCycle = useSettingsStore((state) => state.setAutoCycle)
  const push = useToastStore((state) => state.push)
  const now = useNow()

  const currentTheme = getThemeById(themeId)
  const nextTheme = getNextTheme(themeId)
  const remaining = Math.max(0, (nextSwitchAt ?? now) - now)
  const progress = autoCycle
    ? Math.min(100, Math.max(0, (1 - remaining / THEME_ROTATION_MS) * 100))
    : 0

  const handleAutoCycleChange = (enabled: boolean) => {
    setAutoCycle(enabled)
    push(
      enabled
        ? "Theme rotation on — the next palette arrives in 10 minutes."
        : "Theme rotation paused. Pick any palette below.",
      "info"
    )
  }

  const handleSelect = (theme: AppTheme) => {
    if (autoCycle) {
      push("Turn off auto-switch to choose a theme.", "info")
      return
    }
    setTheme(theme.id)
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1140px] flex-col px-10 pt-[62px] pb-8 xl:px-14">
      <header className="animate-rise">
        <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
          <span className="h-px w-7 bg-ink/20" />
          Preferences
        </p>
        <h1 className="mt-3.5 font-display text-[72px] leading-[0.88] font-extralight tracking-[-0.05em] text-ink">
          Settings
        </h1>
        <p className="mt-3.5 max-w-[460px] text-[13.5px] leading-[1.6] font-light tracking-[0.005em] text-muted-ink">
          Shape how Sundaze looks. Each palette is built from three colors — the
          last one always brings the contrast.
        </p>
      </header>

      <section
        className="glass-panel animate-rise mt-8 rounded-[30px] p-7"
        style={{ animationDelay: "90ms" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="min-w-0 flex-1 basis-[320px]">
            <p className="text-[10px] font-medium tracking-[0.26em] text-muted-ink uppercase">
              Theme rotation
            </p>
            <h2 className="mt-2 font-display text-[30px] leading-tight font-light tracking-[-0.03em] text-ink">
              A new palette every 10 minutes
            </h2>
            <p className="mt-2 max-w-[540px] text-[13px] leading-[1.65] font-light tracking-[0.005em] text-muted-ink">
              With auto-switch on, Sundaze moves through all 43 themes in order.
              Turn it off to freeze the rotation and pick any single theme for
              the whole app.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-5">
            <div className="text-right">
              <p className="text-[9.5px] font-medium tracking-[0.22em] text-faint uppercase">
                {autoCycle ? "Next theme in" : "Rotation paused"}
              </p>
              <p className="mt-1 font-display text-[30px] leading-none font-light text-ink tabular-nums">
                {autoCycle ? formatCountdown(remaining) : "Manual"}
              </p>
            </div>
            <Switch
              checked={autoCycle}
              onCheckedChange={handleAutoCycleChange}
              aria-label="Auto-switch theme every 10 minutes"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line bg-card/45 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <ThemeSwatches theme={currentTheme} />
            <p className="text-[12px] font-light tracking-[0.01em] text-muted-ink">
              Now <span className="text-ink">{currentTheme.name}</span>
            </p>
          </div>

          {autoCycle ? (
            <>
              <RiArrowRightSLine
                aria-hidden="true"
                className="size-4 shrink-0 text-faint"
              />
              <div className="flex min-w-0 items-center gap-3">
                <ThemeSwatches theme={nextTheme} />
                <p className="truncate text-[12px] font-light tracking-[0.01em] text-muted-ink">
                  Next <span className="text-ink">{nextTheme.name}</span>
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2.5">
                <RiRefreshLine
                  aria-hidden="true"
                  className="size-3.5 text-faint"
                />
                <span className="h-1 w-24 overflow-hidden rounded-full bg-ink/15">
                  <span
                    className="block h-full rounded-full bg-sun transition-[width] duration-700 ease-linear"
                    style={{ width: `${progress}%` }}
                  />
                </span>
              </div>
            </>
          ) : (
            <p className="ml-auto text-[11.5px] font-light tracking-[0.02em] text-faint">
              Pick any palette below — it stays until you change it.
            </p>
          )}
        </div>
      </section>

      <div
        className="animate-rise mt-10 flex flex-wrap items-end justify-between gap-4"
        style={{ animationDelay: "150ms" }}
      >
        <div>
          <p className="flex items-center gap-3 text-[10px] font-medium tracking-[0.3em] text-muted-ink uppercase">
            <span className="h-px w-7 bg-ink/20" />
            Themes
          </p>
          <h2 className="mt-3 font-display text-[38px] leading-none font-light tracking-[-0.04em] text-ink">
            Choose a palette
          </h2>
        </div>
        <p className="max-w-[310px] text-right text-[12px] leading-relaxed font-light text-muted-ink">
          {autoCycle
            ? "Auto-switch is on. Turn it off above to unlock manual selection."
            : `${THEMES.length} palettes. The highlighted accent is the contrast color.`}
        </p>
      </div>

      <div
        className="animate-rise mt-5 grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2.5"
        style={{ animationDelay: "210ms" }}
      >
        {THEMES.map((theme, index) => (
          <ThemeCard
            key={theme.id}
            theme={theme}
            index={index}
            isActive={theme.id === themeId}
            locked={autoCycle}
            onSelect={handleSelect}
          />
        ))}
      </div>
    </div>
  )
}
