import { create } from "zustand"

import {
  applyThemeToDocument,
  DEFAULT_THEME,
  getNextTheme,
  getThemeById,
  getThemeIndex,
  THEMES,
} from "@/lib/themes"

export const THEME_ROTATION_MS = 10 * 60 * 1000
const STORAGE_KEY = "sundaze:settings:v1"

interface PersistedSettings {
  themeId: string
  autoCycle: boolean
  nextSwitchAt: number | null
}

interface SettingsState extends PersistedSettings {
  /** Select a specific theme. Only allowed while auto-cycling is off. */
  setTheme: (themeId: string) => void
  setAutoCycle: (enabled: boolean) => void
  advanceTheme: () => void
  /** Called once per second by the scheduler; advances only when due. */
  tick: () => void
}

function persistSettings(settings: PersistedSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Settings persistence is best-effort.
  }
}

function isKnownThemeId(value: unknown): value is string {
  return typeof value === "string" && THEMES.some((theme) => theme.id === value)
}

function loadInitialSettings(): PersistedSettings {
  const now = Date.now()
  let stored: Partial<Record<keyof PersistedSettings, unknown>> | null = null

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      stored = JSON.parse(raw) as Partial<
        Record<keyof PersistedSettings, unknown>
      >
    }
  } catch {
    stored = null
  }

  const storedThemeId = isKnownThemeId(stored?.themeId)
    ? stored.themeId
    : DEFAULT_THEME.id
  const autoCycle =
    typeof stored?.autoCycle === "boolean" ? stored.autoCycle : true

  if (!autoCycle) {
    return { themeId: storedThemeId, autoCycle: false, nextSwitchAt: null }
  }

  let themeId = storedThemeId
  const storedNext =
    typeof stored?.nextSwitchAt === "number" &&
    Number.isFinite(stored.nextSwitchAt)
      ? stored.nextSwitchAt
      : null

  let nextSwitchAt: number
  if (storedNext === null || storedNext > now + THEME_ROTATION_MS) {
    // First launch (or a clock change): start a fresh ten-minute interval.
    nextSwitchAt = now + THEME_ROTATION_MS
  } else if (storedNext <= now) {
    // The app was closed across one or more intervals — advance for each one.
    const elapsed = now - storedNext
    const steps = Math.floor(elapsed / THEME_ROTATION_MS) + 1
    themeId = THEMES[(getThemeIndex(themeId) + steps) % THEMES.length].id
    nextSwitchAt = storedNext + steps * THEME_ROTATION_MS
  } else {
    nextSwitchAt = storedNext
  }

  return { themeId, autoCycle: true, nextSwitchAt }
}

const initialSettings = loadInitialSettings()

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...initialSettings,
  setTheme: (themeId) => {
    if (get().autoCycle) {
      return
    }
    const theme = getThemeById(themeId)
    const next: PersistedSettings = {
      themeId: theme.id,
      autoCycle: false,
      nextSwitchAt: null,
    }
    set(next)
    persistSettings(next)
    applyThemeToDocument(theme.id)
  },
  setAutoCycle: (enabled) => {
    const { themeId } = get()
    const next: PersistedSettings = {
      themeId,
      autoCycle: enabled,
      nextSwitchAt: enabled ? Date.now() + THEME_ROTATION_MS : null,
    }
    set(next)
    persistSettings(next)
  },
  advanceTheme: () => {
    const { themeId, autoCycle } = get()
    const nextTheme = getNextTheme(themeId)
    const next: PersistedSettings = {
      themeId: nextTheme.id,
      autoCycle,
      nextSwitchAt: autoCycle ? Date.now() + THEME_ROTATION_MS : null,
    }
    set(next)
    persistSettings(next)
    applyThemeToDocument(nextTheme.id)
  },
  tick: () => {
    const { autoCycle, nextSwitchAt } = get()
    if (!autoCycle) {
      return
    }
    const now = Date.now()
    if (nextSwitchAt === null) {
      const next: PersistedSettings = {
        themeId: get().themeId,
        autoCycle: true,
        nextSwitchAt: now + THEME_ROTATION_MS,
      }
      set({ nextSwitchAt: next.nextSwitchAt })
      persistSettings(next)
      return
    }
    if (now >= nextSwitchAt) {
      get().advanceTheme()
    }
  },
}))

/** Applies the stored theme before the first React render. */
export function initializeSettings(): void {
  const state = useSettingsStore.getState()
  applyThemeToDocument(state.themeId)
  persistSettings({
    themeId: state.themeId,
    autoCycle: state.autoCycle,
    nextSwitchAt: state.nextSwitchAt,
  })
}
