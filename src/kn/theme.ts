/* Knop panels — theme engine.
   One panel colour (HSL) + a handful of shape/behaviour knobs → every --kn-* variable.
   Pure functions only: no React here, so it can run on the server or in a build step. */

export type Mode = "dark" | "light"
export type LabelMode = "outside" | "inside" | "split"
export type ThumbShape = "pill" | "dot"

export interface KnopTheme {
  mode: Mode
  /** Panel base colour */
  hue: number
  sat: number
  light: number
  /** Panel opacity 0..1 */
  alpha: number
  /** Backdrop blur, px */
  blur: number
  /** Panel corner radius, px */
  radius: number
  /** Control corner radius, px — drives the track, the fill end and the thumb shape */
  ctlRadius: number
  /** Slider row height, px */
  sliderHeight: number
  /** Labels outside the control, inside the track, or a strict left-label/right-control grid */
  labelMode: LabelMode
  /** Centre the label inside the track (inside mode) */
  insideCenter: boolean
  /** Show the numeric value only while hovering/dragging (inside & split modes) */
  peekValue: boolean
  thumbShape: ThumbShape
  /** Thumb width (pill) / base size (dot), px */
  thumbWidth: number
  /** Show the thumb only on hover/drag */
  thumbAutoHide: boolean
  /** Floating value bubble while hovering/dragging */
  hoverValue: boolean
  /** Tick marks on hover/drag */
  showTicks: boolean
  /** Panel border strength 0..100 */
  stroke: number
  /** Control outline strength 0..100 */
  ctlStroke: number
  /** Panel padding, px */
  pad: number
  /** Row gap, px */
  gap: number
  /** Font key from FONTS */
  font: string
  /** Base font size, px */
  fontSize: number
  /** Accent hex */
  accent: string
  /** While true, accent follows panel hue/saturation */
  accentAuto: boolean
}

export const FONTS: Record<string, { label: string; stack: string }> = {
  helvetica: { label: "Helvetica", stack: "'Helvetica Neue', Helvetica, 'Inter Tight', Arial, sans-serif" },
  inter: { label: "Inter", stack: "'Inter Variable', Inter, system-ui, sans-serif" },
  manrope: { label: "Manrope", stack: "'Manrope Variable', Manrope, system-ui, sans-serif" },
  system: { label: "System", stack: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
  mono: { label: "Plex Mono", stack: "'IBM Plex Mono', ui-monospace, monospace" },
  robotoMono: { label: "Roboto Mono", stack: "'Roboto Mono Variable', 'Roboto Mono', ui-monospace, monospace" },
  departure: { label: "Departure Mono", stack: "'Departure Mono', ui-monospace, monospace" },
  serif: { label: "Georgia", stack: "Georgia, 'Times New Roman', serif" },
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const hsla = (h: number, s: number, l: number, a = 1) =>
  `hsla(${Math.round(h)} ${Math.round(s)}% ${Math.round(clamp(l, 0, 100))}% / ${+a.toFixed(3)})`

export function hslToHex(h: number, s: number, l: number): string {
  const sn = clamp(s, 0, 100) / 100
  const ln = clamp(l, 0, 100) / 100
  const c = (1 - Math.abs(2 * ln - 1)) * sn
  const hh = ((h % 360) + 360) % 360
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1))
  const m = ln - c / 2
  const [r, g, b] =
    hh < 60 ? [c, x, 0] : hh < 120 ? [x, c, 0] : hh < 180 ? [0, c, x] : hh < 240 ? [0, x, c] : hh < 300 ? [x, 0, c] : [c, 0, x]
  const to = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, "0")
  return `#${to(r)}${to(g)}${to(b)}`
}

/** Accent derived from panel hue/saturation so they never clash. */
export function deriveAccent(h: number, s: number, dark: boolean): string {
  return hslToHex(h, clamp(s + 50, 38, 88), dark ? 62 : 45)
}

export const DEFAULT_THEME: KnopTheme = {
  mode: "dark",
  hue: 0,
  sat: 0,
  light: 9,
  alpha: 0.78,
  blur: 24,
  radius: 16,
  ctlRadius: 8,
  sliderHeight: 30,
  labelMode: "outside",
  insideCenter: false,
  peekValue: false,
  thumbShape: "pill",
  thumbWidth: 8,
  thumbAutoHide: false,
  hoverValue: true,
  showTicks: true,
  stroke: 50,
  ctlStroke: 50,
  pad: 14,
  gap: 8,
  font: "inter",
  fontSize: 13,
  accent: deriveAccent(0, 0, true),
  accentAuto: true,
}

export interface ThemePreset {
  id: string
  label: string
  theme: KnopTheme
}

/** Build a full theme from a partial one: missing keys come from DEFAULT_THEME,
 *  the accent is derived unless the partial pins one. */
export function makeTheme(p: Partial<KnopTheme>): KnopTheme {
  const t = { ...DEFAULT_THEME, ...p }
  if (p.accent === undefined) {
    t.accentAuto = true
    t.accent = deriveAccent(t.hue, t.sat, t.light < 55)
  } else if (p.accentAuto === undefined) t.accentAuto = false
  return t
}

export const PRESETS: ThemePreset[] = [
  { id: "graphite", label: "Graphite", theme: makeTheme({}) },
  { id: "midnight", label: "Midnight", theme: makeTheme({ hue: 222, sat: 28, light: 10, alpha: 0.8 }) },
  { id: "ember", label: "Ember", theme: makeTheme({ hue: 24, sat: 14, light: 9, alpha: 0.8, radius: 14, ctlRadius: 7 }) },
  { id: "paper", label: "Paper", theme: makeTheme({ mode: "light", hue: 40, sat: 16, light: 95, alpha: 0.88 }) },
  {
    id: "tilescape",
    label: "Tilescape",
    theme: makeTheme({
      hue: 259, alpha: 0.84, blur: 43, radius: 22, ctlRadius: 12, sliderHeight: 38, labelMode: "inside",
      thumbWidth: 4, showTicks: false, gap: 2, fontSize: 11, accent: "#8c6ecf",
    }),
  },
  {
    id: "pianic",
    label: "Pianic",
    theme: makeTheme({
      radius: 17, ctlRadius: 11, sliderHeight: 40, thumbWidth: 5, thumbAutoHide: true, hoverValue: false,
      showTicks: false, stroke: 9, ctlStroke: 0, pad: 20, gap: 9, accent: "#cf6e6e",
    }),
  },
  {
    id: "polya",
    label: "Pólya",
    theme: makeTheme({
      hue: 45, alpha: 0.86, blur: 39, radius: 17, ctlRadius: 11, sliderHeight: 44, stroke: 9, ctlStroke: 0,
      pad: 15, gap: 8, accent: "#c4c4c4",
    }),
  },
  {
    // bridge to the classic Knopika look: violet panel, strict Helvetica
    id: "knopika",
    label: "Knopika Violet",
    theme: makeTheme({
      hue: 273, sat: 74, light: 17, alpha: 0.94, blur: 18, radius: 22, ctlRadius: 12, sliderHeight: 36,
      labelMode: "inside", thumbWidth: 6, stroke: 0, ctlStroke: 0, pad: 16, gap: 6, font: "helvetica",
      accent: "#ffffff",
    }),
  },
]

function hexLuminance(hex: string): number {
  const m = hex.replace("#", "")
  const v = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m.slice(0, 6), 16) || 0
  return 0.2126 * (((v >> 16) & 255) / 255) + 0.7152 * (((v >> 8) & 255) / 255) + 0.0722 * ((v & 255) / 255)
}

export interface KnopPalette {
  panel: string
  panelSolid: string
  well: string
  wellHover: string
  text: string
  dim: string
  faint: string
  thumb: string
  thumbShadow: string
  border: string
  ctlBorder: string
  sliderFill: string
  accent: string
  onAccent: string
  canvas: string
  dot: string
  shadow: string
}

export function derivePalette(t: KnopTheme): KnopPalette {
  // Derive from the actual panel lightness, not the mode flag:
  // dragging Lightness across the mid-point must never break contrast.
  const dark = t.light < 55
  const d = dark ? 1 : -1
  const wellL = t.light + 8 * d
  // Ink colours are one base colour at different alpha — contrast comes from the panel itself.
  const inkS = Math.min(t.sat, dark ? 20 : 30)
  const inkL = dark ? 97 : 8
  return {
    panel: hsla(t.hue, t.sat, t.light, t.alpha),
    panelSolid: hsla(t.hue, t.sat, t.light),
    well: hsla(t.hue, t.sat, wellL, Math.min(1, t.alpha + 0.18)),
    wellHover: hsla(t.hue, t.sat, wellL + 4 * d, Math.min(1, t.alpha + 0.22)),
    text: hsla(t.hue, inkS, inkL, 0.95),
    dim: hsla(t.hue, inkS, inkL, 0.62),
    faint: hsla(t.hue, inkS, inkL, 0.38),
    // solid ink pulled 20% toward the panel — never pure white or pure black
    thumb: hsla(t.hue, inkS, inkL + (t.light - inkL) * 0.2),
    thumbShadow: dark ? "0 1px 4px rgba(0,0,0,.45), inset 0 0 0 1px rgba(0,0,0,.12)" : "0 1px 2px rgba(0,0,0,.18)",
    border: hsla(t.hue, inkS, inkL, 0.22 * (t.stroke / 100)),
    ctlBorder: hsla(t.hue, inkS, inkL, 0.18 * (t.ctlStroke / 100)),
    sliderFill: hsla(t.hue, inkS, inkL, dark ? 0.16 : 0.1),
    accent: t.accent,
    onAccent: hexLuminance(t.accent) > 0.45 ? "#141414" : "#fafafa",
    canvas: hsla(t.hue, Math.min(t.sat, 20), dark ? Math.max(t.light - 5, 4) : Math.min(t.light + 4, 99)),
    dot: hsla(t.hue, inkS, inkL, 0.08),
    shadow: dark ? "0 12px 40px rgba(0,0,0,.35)" : "0 10px 30px rgba(0,0,0,.10)",
  }
}

export function themeToVars(t: KnopTheme): Record<string, string> {
  const p = derivePalette(t)
  return {
    "--kn-panel": p.panel,
    "--kn-panel-solid": p.panelSolid,
    "--kn-well": p.well,
    "--kn-well-hover": p.wellHover,
    "--kn-text": p.text,
    "--kn-dim": p.dim,
    "--kn-faint": p.faint,
    "--kn-thumb": p.thumb,
    "--kn-thumb-shadow": p.thumbShadow,
    "--kn-border": p.border,
    "--kn-ctl-border": p.ctlBorder,
    "--kn-slider-fill": p.sliderFill,
    "--kn-accent": p.accent,
    "--kn-on-accent": p.onAccent,
    "--kn-canvas": p.canvas,
    "--kn-dot": p.dot,
    "--kn-shadow": p.shadow,
    "--kn-radius": `${t.radius}px`,
    "--kn-ctl-radius": `${t.ctlRadius}px`,
    "--kn-pad": `${t.pad}px`,
    "--kn-gap": `${t.gap}px`,
    "--kn-blur": `${t.blur}px`,
    "--kn-slider-h": `${t.sliderHeight}px`,
    "--kn-font": FONTS[t.font]?.stack ?? FONTS.inter.stack,
    "--kn-fs": `${t.fontSize}px`,
  }
}

/* ---------- export / import ---------- */

export function exportCssVars(t: KnopTheme, selector = ".knop-scope"): string {
  const body = Object.entries(themeToVars(t))
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n")
  return `/* Knop theme */\n${selector} {\n${body}\n}`
}

export function exportJson(t: KnopTheme, name = "knop-theme"): string {
  return JSON.stringify({ name, version: 1, ...t }, null, 2)
}

export function exportTailwind(t: KnopTheme): string {
  const p = derivePalette(t)
  return `// tailwind.config — knop colours
colors: {
  knop: {
    panel: '${p.panelSolid}',
    well: '${hsla(t.hue, t.sat, t.light + (t.light < 55 ? 8 : -8))}',
    text: '${p.text}',
    dim: '${p.dim}',
    accent: '${p.accent}',
  },
},
borderRadius: {
  'knop-panel': '${t.radius}px',
  'knop-ctl': '${t.ctlRadius}px',
}`
}

const KEYS = Object.keys(DEFAULT_THEME) as (keyof KnopTheme)[]

/** Parse exported JSON (or any object) back into a theme. Unknown keys are dropped,
 *  wrong types fall back to defaults. Returns null when the input is not an object. */
export function parseTheme(input: string | unknown): { name?: string; theme: KnopTheme } | null {
  let o: unknown = input
  if (typeof input === "string") {
    try {
      o = JSON.parse(input)
    } catch {
      return null
    }
  }
  if (!o || typeof o !== "object") return null
  const src = o as Record<string, unknown>
  const out: Partial<KnopTheme> = {}
  for (const k of KEYS) {
    if (k in src && typeof src[k] === typeof DEFAULT_THEME[k]) (out as Record<string, unknown>)[k] = src[k]
  }
  const theme = makeTheme(out)
  if (typeof src.accentAuto === "boolean") theme.accentAuto = src.accentAuto
  return { name: typeof src.name === "string" ? src.name : undefined, theme }
}

/** Apply a patch the way the configurator does: mode flips keep the panel readable,
 *  auto accent follows the panel colour, picking an accent switches auto off. */
export function patchTheme(prev: KnopTheme, p: Partial<KnopTheme>): KnopTheme {
  const next = { ...prev, ...p }
  if (p.mode && p.mode !== prev.mode) {
    if (p.mode === "light" && next.light < 60) next.light = 95
    if (p.mode === "dark" && next.light > 40) next.light = 9
  }
  if (p.accent !== undefined && p.accentAuto === undefined) next.accentAuto = false
  if (next.accentAuto && (p.hue !== undefined || p.sat !== undefined || p.mode !== undefined || p.light !== undefined || p.accentAuto === true)) {
    next.accent = deriveAccent(next.hue, next.sat, next.light < 55)
  }
  return next
}

/** Shallow equality for themes (used to show "modified" state). */
export function sameTheme(a: KnopTheme, b: KnopTheme): boolean {
  return KEYS.every((k) => a[k] === b[k])
}
