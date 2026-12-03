/* Knop panels — theme engine.
   One panel colour (HSL) + a handful of shape/behaviour knobs → every --kn-* variable.
   Pure functions only: no React here, so it can run on the server or in a build step. */

export type Mode = "dark" | "light" | "auto"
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
  /** 0..100 — how much the panel takes the hue/saturation of the background it floats over (needs a ground colour) */
  groundTint: number
  /** 0..100 — contrast of controls (wells, fills) against the panel */
  ctlContrast: number
  /** 0..100 — soft top highlight on the panel glass */
  sheen: number
}

/** `google`: Google Fonts family spec — such fonts are loaded on demand by KnopScope (see ensureFont). */
export const FONTS: Record<string, { label: string; stack: string; google?: string }> = {
  helvetica: { label: "Helvetica", stack: "'Helvetica Neue', Helvetica, 'Inter Tight', Arial, sans-serif" },
  inter: { label: "Inter", stack: "'Inter Variable', Inter, system-ui, sans-serif" },
  geist: { label: "Geist", stack: "Geist, 'Inter Variable', system-ui, sans-serif", google: "Geist:wght@100..900" },
  manrope: { label: "Manrope", stack: "'Manrope Variable', Manrope, system-ui, sans-serif" },
  system: { label: "System", stack: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
  mono: { label: "Plex Mono", stack: "'IBM Plex Mono', ui-monospace, monospace" },
  geistMono: { label: "Geist Mono", stack: "'Geist Mono', ui-monospace, monospace", google: "Geist+Mono:wght@100..900" },
  robotoMono: { label: "Roboto Mono", stack: "'Roboto Mono Variable', 'Roboto Mono', ui-monospace, monospace" },
  departure: { label: "Departure Mono", stack: "'Departure Mono', ui-monospace, monospace" },
  serif: { label: "Georgia", stack: "Georgia, 'Times New Roman', serif" },
}

/** Adds the Google Fonts stylesheet for a FONTS key once per page (no-op for local/system fonts or outside the browser). */
export function ensureFont(key: string) {
  const g = FONTS[key]?.google
  if (!g || typeof document === "undefined") return
  const id = `kn-font-${key}`
  if (document.getElementById(id)) return
  const link = document.createElement("link")
  link.id = id
  link.rel = "stylesheet"
  link.href = `https://fonts.googleapis.com/css2?family=${g}&display=swap`
  document.head.appendChild(link)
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
  groundTint: 0,
  ctlContrast: 50,
  sheen: 0,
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
    // tuned in Pólya (theme/polya.json), works on every stage background
    theme: makeTheme({
      mode: "dark", hue: 0, sat: 0, light: 9, alpha: 0.78, blur: 60, radius: 24, ctlRadius: 13, sliderHeight: 41,
      labelMode: "inside", insideCenter: true, peekValue: true, thumbShape: "pill", thumbWidth: 3, thumbAutoHide: true,
      hoverValue: true, showTicks: false, stroke: 0, ctlStroke: 0, pad: 15, gap: 7, font: "inter", fontSize: 12,
      accent: "#ffffff", accentAuto: false, groundTint: 70, ctlContrast: 60, sheen: 40,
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
  sheen: string
  /** ink is light (panel reads dark) */
  dark: boolean
}

type RGB = [number, number, number]
const hexRgb = (hex: string): RGB => {
  const m = hex.replace("#", "")
  const v = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m.slice(0, 6), 16) || 0
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
}
const hslRgb = (h: number, s: number, l: number): RGB => hexRgb(hslToHex(h, s, l))
const rgbHsl = ([r, g, b]: RGB): [number, number, number] => {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255]
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const d = max - min
  let h = 0
  if (d > 0) {
    if (max === rn) h = ((gn - bn) / d) % 6
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h = (h * 60 + 360) % 360
  }
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  return [h, s * 100, l * 100]
}
const relLum = ([r, g, b]: RGB) => {
  const f = (v: number) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const mixRgb = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB
const rgba = ([r, g, b]: RGB, a = 1) => `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${+a.toFixed(3)})`
/** shortest-path hue interpolation */
const lerpHue = (a: number, b: number, t: number) => {
  const d = ((b - a + 540) % 360) - 180
  return (a + d * t + 360) % 360
}

export interface PaletteContext {
  /** Colour of the background the panels float over. Enables groundTint and contrast that accounts for transparency. */
  ground?: string
}

/** The panel's own colour after groundTint is applied. */
export function panelColor(t: KnopTheme, ctx: PaletteContext = {}): { h: number; s: number; l: number } {
  let h = t.hue
  let s = t.sat
  if (ctx.ground && t.groundTint > 0) {
    const [gh, gs] = rgbHsl(hexRgb(ctx.ground))
    const k = t.groundTint / 100
    if (gs > 4) h = s > 4 ? lerpHue(h, gh, k) : gh
    s = s + (Math.min(gs, 80) - s) * k
  }
  // auto: keep the panel's depth but mirror it on light backgrounds (7% dark ↔ 93% light)
  let l = t.light
  if (t.mode === "auto" && ctx.ground) {
    const groundLight = relLum(hexRgb(ctx.ground)) > 0.4
    const panelDark = t.light < 50
    if (groundLight === panelDark) l = 100 - t.light
  }
  return { h, s, l }
}

export function derivePalette(t: KnopTheme, ctx: PaletteContext = {}): KnopPalette {
  const pc = panelColor(t, ctx)
  const panelRgb = hslRgb(pc.h, pc.s, pc.l)
  // What the eye actually sees: the translucent panel over the background (or over itself when unknown).
  const behind = ctx.ground ? hexRgb(ctx.ground) : panelRgb
  const seen = mixRgb(behind, panelRgb, Math.min(1, t.alpha + 0.12)) // + a little for the blur's averaging
  const dark = relLum(seen) < 0.3
  // One ink colour; every control is that ink at some alpha over the panel, so controls inherit
  // the panel's hue, transparency and blur instead of sitting on top as foreign opaque blocks.
  const ink: RGB = dark ? hslRgb(pc.h, Math.min(pc.s, 18), 97) : hslRgb(pc.h, Math.min(pc.s, 30), 9)
  const c = Math.max(0, Math.min(100, t.ctlContrast ?? 50)) / 100
  const wellA = dark ? 0.04 + 0.16 * c : 0.035 + 0.11 * c
  const hoverA = wellA + (dark ? 0.06 : 0.05)
  const fillA = wellA + (dark ? 0.1 + 0.08 * c : 0.07 + 0.06 * c)
  const sheenA = (t.sheen ?? 0) / 100
  return {
    panel: rgba(panelRgb, t.alpha),
    panelSolid: rgba(mixRgb(seen, panelRgb, 0.35)),
    well: rgba(ink, wellA),
    wellHover: rgba(ink, hoverA),
    text: rgba(ink, 0.96),
    dim: rgba(ink, dark ? 0.68 : 0.66),
    faint: rgba(ink, dark ? 0.44 : 0.46),
    // solid ink pulled 15% toward what's behind — never pure white or black
    thumb: rgba(mixRgb(ink, seen, 0.15)),
    thumbShadow: dark ? "0 1px 4px rgba(0,0,0,.45), inset 0 0 0 1px rgba(0,0,0,.12)" : "0 1px 3px rgba(0,0,0,.22)",
    border: rgba(ink, 0.24 * (t.stroke / 100)),
    ctlBorder: rgba(ink, 0.22 * (t.ctlStroke / 100)),
    sliderFill: rgba(ink, fillA),
    accent: t.accent,
    onAccent: hexLuminance(t.accent) > 0.45 ? "#141414" : "#fafafa",
    canvas: ctx.ground ?? hsla(pc.h, Math.min(pc.s, 20), dark ? Math.max(pc.l - 5, 4) : Math.min(pc.l + 4, 99)),
    dot: rgba(ink, 0.08),
    shadow: dark ? "0 12px 40px rgba(0,0,0,.35)" : "0 10px 30px rgba(0,0,0,.12)",
    sheen: sheenA > 0 ? `linear-gradient(180deg, ${rgba(dark ? [255, 255, 255] : [255, 255, 255], 0.14 * sheenA)}, transparent 42%)` : "none",
    dark,
  }
}

export function themeToVars(t: KnopTheme, ctx: PaletteContext = {}): Record<string, string> {
  const p = derivePalette(t, ctx)
  return {
    "--kn-panel": p.panel,
    "--kn-panel-solid": p.panelSolid,
    "--kn-panel-sheen": p.sheen,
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

export function exportCssVars(t: KnopTheme, selector = ".knop-scope", ctx: PaletteContext = {}): string {
  const body = Object.entries(themeToVars(t, ctx))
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
  if (p.mode && p.mode !== prev.mode && p.mode !== "auto") {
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
