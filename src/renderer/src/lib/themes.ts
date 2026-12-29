export type ThemeMode = "light" | "dark"

export interface ThemeColor {
  name: string
  hex: string
}

export interface AppTheme {
  id: string
  name: string
  mode: ThemeMode
  /** [base, secondary, contrast accent] — the three given colors, in order. */
  colors: readonly [ThemeColor, ThemeColor, ThemeColor]
}

function defineTheme(
  id: string,
  mode: ThemeMode,
  names: readonly [string, string, string],
  hexes: readonly [string, string, string]
): AppTheme {
  return {
    id,
    mode,
    name: names.join(" · "),
    colors: [
      { name: names[0], hex: hexes[0] },
      { name: names[1], hex: hexes[1] },
      { name: names[2], hex: hexes[2] },
    ],
  }
}

/** All 43 palettes, in rotation order. The third color is always the contrast accent. */
export const THEMES: readonly AppTheme[] = [
  defineTheme(
    "black-cyan-magenta",
    "dark",
    ["Black", "Cyan", "Magenta"],
    ["#0A0B0E", "#22D3EE", "#FF2E93"]
  ),
  defineTheme(
    "dune-ochre-deep-umber-turquoise",
    "light",
    ["Dune Ochre", "Deep Umber", "Turquoise"],
    ["#D9A45B", "#3B2A20", "#16B8A6"]
  ),
  defineTheme(
    "indigo-black-bone-amber",
    "dark",
    ["Indigo Black", "Bone", "Amber"],
    ["#12111F", "#EFE6D5", "#FFB02E"]
  ),
  defineTheme(
    "dark-blue-midnight-navy-sunset-orange",
    "dark",
    ["Dark Blue", "Midnight Navy", "Sunset Orange"],
    ["#0F2A4A", "#081A30", "#FF7A2F"]
  ),
  defineTheme(
    "oxblood-red-apricot-glow-electric-cyan",
    "dark",
    ["Oxblood Red", "Apricot Glow", "Electric Cyan"],
    ["#4B1218", "#FFB98A", "#19E3E3"]
  ),
  defineTheme(
    "chalk-white-ink-black-acid-green",
    "light",
    ["Chalk White", "Ink Black", "Acid Green"],
    ["#F3F1EA", "#141413", "#B8FF2C"]
  ),
  defineTheme(
    "sage-off-white-tomato-red",
    "light",
    ["Sage", "Off White", "Tomato Red"],
    ["#9CAF88", "#F4F1E8", "#FF4B33"]
  ),
  defineTheme(
    "gray-silver-yellow",
    "light",
    ["Gray", "Silver", "Yellow"],
    ["#B0B4B6", "#E8EAEC", "#FFE13B"]
  ),
  defineTheme(
    "ice-blue-midnight-ink-vermillion",
    "light",
    ["Ice Blue", "Midnight Ink", "Vermillion"],
    ["#D7EEF7", "#0C1626", "#E8422E"]
  ),
  defineTheme(
    "forest-green-ivory-coral",
    "dark",
    ["Forest Green", "Ivory", "Coral"],
    ["#123B2C", "#F3ECD9", "#FF6B5E"]
  ),
  defineTheme(
    "mandarin-orange-forest-green-crest-yellow",
    "light",
    ["Mandarin Orange", "Forest Green", "Crest Yellow"],
    ["#F28C28", "#173F2B", "#F7D046"]
  ),
  defineTheme(
    "onyx-black-electric-indigo-tropical-mint",
    "dark",
    ["Onyx Black", "Electric Indigo", "Tropical Mint"],
    ["#111114", "#4F46E5", "#3EE6B0"]
  ),
  defineTheme(
    "teal-blue-navy-blue-crimson-pink",
    "dark",
    ["Teal Blue", "Navy Blue", "Crimson Pink"],
    ["#0B4F60", "#0B1F3F", "#F43F72"]
  ),
  defineTheme(
    "pool-blue-dark-cocoa-solar-yellow",
    "light",
    ["Pool Blue", "Dark Cocoa", "Solar Yellow"],
    ["#58C4E8", "#3B2A20", "#FFD43B"]
  ),
  defineTheme(
    "soft-blue-midnight-navy-coral-blue",
    "light",
    ["Soft Blue", "Midnight Navy", "Coral Blue"],
    ["#D6E6F5", "#111C34", "#2F9FE0"]
  ),
  defineTheme(
    "salt-grey-deep-olive-hibiscus-pink",
    "light",
    ["Salt Grey", "Deep Olive", "Hibiscus Pink"],
    ["#DDDFDA", "#3A4226", "#E8467C"]
  ),
  defineTheme(
    "mandarin-orange-blush-pink-daffodil-yellow",
    "light",
    ["Mandarin Orange", "Blush Pink", "Daffodil Yellow"],
    ["#F6A65D", "#F5D3D3", "#FFE24A"]
  ),
  defineTheme(
    "galaxy-black-seal-grey-sunrise-orange",
    "dark",
    ["Galaxy Black", "Seal Grey", "Sunrise Orange"],
    ["#0B0C10", "#8A8E94", "#FF8A3D"]
  ),
  defineTheme(
    "sky-blue-cloud-white-scarlet-red",
    "light",
    ["Sky Blue", "Cloud White", "Scarlet Red"],
    ["#B9E4FF", "#F8FAFC", "#FF2E2E"]
  ),
  defineTheme(
    "midnight-ink-azure-blue-vermillion-orange",
    "dark",
    ["Midnight Ink", "Azure Blue", "Vermillion Orange"],
    ["#0A1020", "#1E8FFF", "#FF5A2A"]
  ),
  defineTheme(
    "oat-cream-coffee-blue-tangerine",
    "light",
    ["Oat Cream", "Coffee Blue", "Tangerine"],
    ["#F2E8D5", "#34495C", "#FF7A1A"]
  ),
  defineTheme(
    "butter-cream-coral-orange-galactic-purple",
    "light",
    ["Butter Cream", "Coral Orange", "Galactic Purple"],
    ["#FFF2C2", "#FF7F50", "#6B3FA0"]
  ),
  defineTheme(
    "cyan-navy-ghost-white-neon-pear",
    "dark",
    ["Cyan Navy", "Ghost White", "Neon Pear"],
    ["#0B2A3A", "#F4F6FA", "#D2FF3F"]
  ),
  defineTheme(
    "ghost-white-cool-gray-freezing-blue",
    "light",
    ["Ghost White", "Cool Gray", "Freezing Blue"],
    ["#F6F7FB", "#8C97A8", "#00A6ED"]
  ),
  defineTheme(
    "galactic-blue-true-blue-magenta-pink",
    "dark",
    ["Galactic Blue", "True Blue", "Magenta Pink"],
    ["#1B2466", "#0057FF", "#FF2E9A"]
  ),
  defineTheme(
    "black-olive-alabaster-butterlight",
    "dark",
    ["Black Olive", "Alabaster", "Butterlight"],
    ["#2A2C1D", "#ECEAE0", "#FFE98A"]
  ),
  defineTheme(
    "shell-pink-oxblood-lacquer-red",
    "light",
    ["Shell Pink", "Oxblood", "Lacquer Red"],
    ["#F4D3CC", "#57121D", "#E11D2E"]
  ),
  defineTheme(
    "espresso-linen-celadon",
    "dark",
    ["Espresso", "Linen", "Celadon"],
    ["#2B1D16", "#EFE6D8", "#A8D5BA"]
  ),
  defineTheme(
    "midnight-blue-ice-blue-tangerine",
    "dark",
    ["Midnight Blue", "Ice Blue", "Tangerine"],
    ["#101E3F", "#D6EEFF", "#FF8C1A"]
  ),
  defineTheme(
    "oxblood-ballet-pink-liquid-silver",
    "dark",
    ["Oxblood", "Ballet Pink", "Liquid Silver"],
    ["#4A0D17", "#F4C7D0", "#D9DDE2"]
  ),
  defineTheme(
    "glacier-blue-navy-lemon",
    "light",
    ["Glacier Blue", "Navy", "Lemon"],
    ["#C7E6F5", "#14213D", "#F4FF4F"]
  ),
  defineTheme(
    "deep-teal-cream-orange",
    "dark",
    ["Deep Teal", "Cream", "Orange"],
    ["#0C3B3C", "#F4E8D0", "#FF8A1F"]
  ),
  defineTheme(
    "black-plum-pearl-glacier-mint",
    "dark",
    ["Black Plum", "Pearl", "Glacier Mint"],
    ["#231123", "#F2EFE9", "#9BE8D8"]
  ),
  defineTheme(
    "oat-pine-persimmon",
    "light",
    ["Oat", "Pine", "Persimmon"],
    ["#EADFCB", "#1E4637", "#F26B38"]
  ),
  defineTheme(
    "bottle-green-bone-vermillion",
    "dark",
    ["Bottle Green", "Bone", "Vermillion"],
    ["#0B3D2E", "#EFE7D8", "#FF4A2E"]
  ),
  defineTheme(
    "indigo-celadon-gold",
    "dark",
    ["Indigo", "Celadon", "Gold"],
    ["#2B2A6B", "#A8D5BA", "#FFC72C"]
  ),
  defineTheme(
    "damson-vellum-chartreuse",
    "dark",
    ["Damson", "Vellum", "Chartreuse"],
    ["#3B1F33", "#F0E6CF", "#C6F432"]
  ),
  defineTheme(
    "butter-roast-morello",
    "light",
    ["Butter", "Roast", "Morello"],
    ["#F5E3A1", "#3B241B", "#C2183A"]
  ),
  defineTheme(
    "black-ice-frost-flare",
    "dark",
    ["Black Ice", "Frost", "Flare"],
    ["#0D141A", "#DDEAF2", "#FF5A36"]
  ),
  defineTheme(
    "carbon-fog-laser-lime",
    "dark",
    ["Carbon", "Fog", "Laser Lime"],
    ["#18191B", "#A7ADB2", "#B6FF2E"]
  ),
  defineTheme(
    "egyptian-blue-stone-blue-scarlet-red",
    "dark",
    ["Egyptian Blue", "Stone Blue", "Scarlet Red"],
    ["#1034A6", "#5E7C9A", "#FF3B30"]
  ),
  defineTheme(
    "flamingo-pink-plum-pink-electric-blue",
    "light",
    ["Flamingo Pink", "Plum Pink", "Electric Blue"],
    ["#F58EA4", "#B76E9B", "#0066FF"]
  ),
  defineTheme(
    "charcoal-sand-electric-blue",
    "dark",
    ["Charcoal", "Sand", "Electric Blue"],
    ["#24262A", "#D6C7A8", "#2E7BFF"]
  ),
]

export const DEFAULT_THEME = THEMES[0]

export function getThemeById(themeId: string): AppTheme {
  return THEMES.find((theme) => theme.id === themeId) ?? DEFAULT_THEME
}

export function getThemeIndex(themeId: string): number {
  const index = THEMES.findIndex((theme) => theme.id === themeId)
  return index >= 0 ? index : 0
}

export function getNextTheme(themeId: string): AppTheme {
  return THEMES[(getThemeIndex(themeId) + 1) % THEMES.length]
}

/* -------------------------------------------------------------------------- */
/*                              Color utilities                               */
/* -------------------------------------------------------------------------- */

interface Rgb {
  r: number
  g: number
  b: number
}

function parseHex(hex: string): Rgb {
  const value = hex.replace("#", "")
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  }
}

function toHex({ r, g, b }: Rgb): string {
  const channel = (input: number) =>
    Math.round(Math.min(255, Math.max(0, input)))
      .toString(16)
      .padStart(2, "0")
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase()
}

/** Linear sRGB mix: amountB = 0 returns a, amountB = 1 returns b. */
function mix(hexA: string, hexB: string, amountB: number): string {
  const a = parseHex(hexA)
  const b = parseHex(hexB)
  const t = Math.min(1, Math.max(0, amountB))
  return toHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  })
}

function withAlpha(hex: string, alpha: number): string {
  const { r, g, b } = parseHex(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function channelLuminance(channel: number): number {
  const normalized = channel / 255
  return normalized <= 0.04045
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = parseHex(hex)
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  )
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = relativeLuminance(hexA)
  const b = relativeLuminance(hexB)
  const lighter = Math.max(a, b)
  const darker = Math.min(a, b)
  return (lighter + 0.05) / (darker + 0.05)
}

/** Picks the readable ink (near-black or white) for a filled color. */
export function readableInkOn(background: string): string {
  const lightContrast = contrastRatio("#FFFFFF", background)
  const darkContrast = contrastRatio("#0B0B0C", background)
  return lightContrast >= darkContrast ? "#FFFFFF" : "#0B0B0C"
}

function shiftUntilContrast(
  backgrounds: string[],
  startColor: string,
  target: number,
  toward: string
): string {
  const minimum = (color: string) =>
    Math.min(
      ...backgrounds.map((background) => contrastRatio(color, background))
    )

  if (minimum(startColor) >= target) {
    return startColor
  }

  for (let step = 1; step <= 40; step += 1) {
    const candidate = mix(startColor, toward, step / 40)
    if (minimum(candidate) >= target) {
      return candidate
    }
  }
  return toward
}

export interface ThemeTokens {
  mode: ThemeMode
  background: string
  foreground: string
  /** The raw second color from the palette, used for ambient glows. */
  themeSecondary: string
  card: string
  cardForeground: string
  popover: string
  popoverForeground: string
  primary: string
  primaryForeground: string
  secondary: string
  secondaryForeground: string
  muted: string
  mutedForeground: string
  accent: string
  accentForeground: string
  accentStrong: string
  destructive: string
  destructiveForeground: string
  border: string
  input: string
  ring: string
  faint: string
  positive: string
  glassBorder: string
  glassHighlight: string
  shadowColor: string
  sidebar: string
  sidebarForeground: string
  sidebarPrimary: string
  sidebarPrimaryForeground: string
  sidebarAccent: string
  sidebarAccentForeground: string
  sidebarBorder: string
  sidebarRing: string
}

/**
 * Derives a full, readable UI palette from a theme's three colors:
 *  - base       → app background and surfaces
 *  - secondary  → tint for foreground text, muted text and ambient light
 *  - accent     → contrast color for primary buttons, play controls, progress,
 *                 now-playing bars, glows and selection rings
 */
export function deriveTokens(theme: AppTheme): ThemeTokens {
  const isDark = theme.mode === "dark"
  const background = theme.colors[0].hex
  const secondaryColor = theme.colors[1].hex
  const accent = theme.colors[2].hex
  const inkToward = isDark ? "#FFFFFF" : "#0A0908"

  const card = isDark
    ? mix(background, "#FFFFFF", 0.06)
    : mix(background, "#FFFFFF", 0.6)
  const popover = isDark
    ? mix(background, "#FFFFFF", 0.085)
    : mix(background, "#FFFFFF", 0.82)

  const initialInk = isDark
    ? mix(secondaryColor, "#FFFFFF", 0.62)
    : mix(secondaryColor, "#0F0D0B", 0.45)

  const foreground = shiftUntilContrast(
    [background, card, popover],
    initialInk,
    7,
    inkToward
  )

  const initialMuted = mix(foreground, background, 0.36)
  const mutedForeground = shiftUntilContrast(
    [background, card, popover],
    initialMuted,
    4.6,
    inkToward
  )

  const initialFaint = mix(foreground, background, 0.54)
  const faint = shiftUntilContrast(
    [background, card],
    initialFaint,
    3.2,
    inkToward
  )

  const accentForeground = readableInkOn(accent)
  // Thin accent strokes (progress, equalizer bars, dots) stay legible even
  // when the contrast color itself is a very light yellow, silver or lemon.
  const accentStrong = shiftUntilContrast(
    [background, card],
    accent,
    3,
    isDark ? "#FFFFFF" : foreground
  )

  const muted = isDark
    ? mix(background, foreground, 0.1)
    : mix(background, foreground, 0.075)

  const destructive = isDark ? "#FF7A75" : "#B9372D"
  const positive = isDark ? "#8BE0A4" : "#2F7D54"
  const border = withAlpha(foreground, isDark ? 0.16 : 0.11)
  const input = withAlpha(foreground, isDark ? 0.22 : 0.16)
  const ring = withAlpha(accentStrong, 0.65)

  return {
    mode: theme.mode,
    background,
    foreground,
    themeSecondary: secondaryColor,
    card,
    cardForeground: foreground,
    popover,
    popoverForeground: foreground,
    primary: accent,
    primaryForeground: accentForeground,
    secondary: muted,
    secondaryForeground: foreground,
    muted,
    mutedForeground,
    accent,
    accentForeground,
    accentStrong,
    destructive,
    destructiveForeground: readableInkOn(destructive),
    border,
    input,
    ring,
    faint,
    positive,
    glassBorder: isDark
      ? "rgba(255, 255, 255, 0.16)"
      : "rgba(255, 255, 255, 0.8)",
    glassHighlight: isDark
      ? "rgba(255, 255, 255, 0.18)"
      : "rgba(255, 255, 255, 0.92)",
    shadowColor: isDark ? "rgba(0, 0, 0, 0.55)" : "rgba(0, 0, 0, 0.28)",
    sidebar: background,
    sidebarForeground: foreground,
    sidebarPrimary: accent,
    sidebarPrimaryForeground: accentForeground,
    sidebarAccent: card,
    sidebarAccentForeground: foreground,
    sidebarBorder: border,
    sidebarRing: ring,
  }
}

const tokenCache = new Map<string, ThemeTokens>()

export function getThemeTokens(themeId: string): ThemeTokens {
  const theme = getThemeById(themeId)
  const cached = tokenCache.get(theme.id)
  if (cached) {
    return cached
  }
  const tokens = deriveTokens(theme)
  tokenCache.set(theme.id, tokens)
  return tokens
}

/** CSS custom properties consumed by Tailwind and the app's theme-aware styles. */
export function themeCssVariables(tokens: ThemeTokens): Record<string, string> {
  return {
    "--background": tokens.background,
    "--foreground": tokens.foreground,
    "--theme-secondary": tokens.themeSecondary,
    "--card": tokens.card,
    "--card-foreground": tokens.cardForeground,
    "--popover": tokens.popover,
    "--popover-foreground": tokens.popoverForeground,
    "--primary": tokens.primary,
    "--primary-foreground": tokens.primaryForeground,
    "--secondary": tokens.secondary,
    "--secondary-foreground": tokens.secondaryForeground,
    "--muted": tokens.muted,
    "--muted-foreground": tokens.mutedForeground,
    "--accent": tokens.accent,
    "--accent-foreground": tokens.accentForeground,
    "--destructive": tokens.destructive,
    "--destructive-foreground": tokens.destructiveForeground,
    "--border": tokens.border,
    "--input": tokens.input,
    "--ring": tokens.ring,
    "--faint": tokens.faint,
    "--accent-strong": tokens.accentStrong,
    "--positive": tokens.positive,
    "--glass-border": tokens.glassBorder,
    "--glass-highlight": tokens.glassHighlight,
    "--shadow-color": tokens.shadowColor,
    "--sidebar": tokens.sidebar,
    "--sidebar-foreground": tokens.sidebarForeground,
    "--sidebar-primary": tokens.sidebarPrimary,
    "--sidebar-primary-foreground": tokens.sidebarPrimaryForeground,
    "--sidebar-accent": tokens.sidebarAccent,
    "--sidebar-accent-foreground": tokens.sidebarAccentForeground,
    "--sidebar-border": tokens.sidebarBorder,
    "--sidebar-ring": tokens.sidebarRing,
  }
}

/** Applies a theme to the document and syncs the native window chrome. */
export function applyThemeToDocument(themeId: string): void {
  const theme = getThemeById(themeId)
  const tokens = getThemeTokens(theme.id)
  const root = document.documentElement
  const variables = themeCssVariables(tokens)

  for (const [name, value] of Object.entries(variables)) {
    root.style.setProperty(name, value)
  }
  root.style.colorScheme = theme.mode
  root.dataset.theme = theme.id
  root.dataset.themeMode = theme.mode

  // Keep the native title bar / window background in sync. The optional
  // chaining keeps this safe in non-Electron preview contexts.
  void window.sundaze
    ?.setWindowTheme({
      backgroundColor: tokens.background,
      symbolColor: tokens.foreground,
    })
    .catch(() => {
      // Native chrome sync is best-effort; the web UI still updates.
    })
}
