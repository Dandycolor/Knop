"use client"

import { useEffect, useRef, useState } from "react"
import { cx, pointerTrack, useDismiss } from "./hooks"
import { Popover } from "./Select"
import { HUE_TRACK, SliderTrack } from "./Slider"
import { hslToHex } from "./theme"

/* ---- colour utils ---- */
export function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace("#", "")
  const int = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m.padEnd(6, "0").slice(0, 6), 16) || 0
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255]
}
export const rgbToHex = (r: number, g: number, b: number) => `#${[r, g, b].map((n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, "0")).join("")}`

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const [r, g, b] = hexToRgb(hex).map((n) => n / 255)
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d > 0) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max === 0 ? 0 : d / max, v: max }
}

export function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((n) => n / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  return [Math.round(hexToHsv(hex).h), Math.round(s * 100), Math.round(l * 100)]
}

type Fmt = "hex" | "rgb" | "hsl"
const show = (hex: string, f: Fmt) => {
  if (f === "hex") return hex.replace("#", "").toUpperCase()
  if (f === "rgb") return hexToRgb(hex).join(", ")
  return hexToHsl(hex).join(", ")
}
/** Parse "ff00aa", "255, 0, 170" or "320, 100, 50" depending on the format. */
function parse(txt: string, f: Fmt): string | null {
  if (f === "hex") {
    const c = txt.replace(/[^0-9a-f]/gi, "")
    return c.length === 6 || c.length === 3 ? `#${c.toLowerCase()}` : null
  }
  const n = txt.match(/-?\d+(\.\d+)?/g)?.map(Number)
  if (!n || n.length < 3) return null
  return f === "rgb" ? rgbToHex(n[0], n[1], n[2]) : hslToHex(n[0], n[1], n[2])
}

/** Swatch button that opens the full picker in a popover. */
export function ColorPicker({ value, onChange, label, swatches }: { value: string; onChange: (hex: string) => void; label?: string; swatches?: string[] }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  useDismiss(open, () => setOpen(false))
  return (
    <>
      <button ref={btn} data-kn-anchor type="button" aria-label={label ?? `Colour ${value}`} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="kn-colorbtn">
        <span className="kn-swatch kn-checker">
          <span style={{ background: value }} />
        </span>
        <span className="kn-mono-ish">{value.replace("#", "").toUpperCase()}</span>
      </button>
      <Popover anchor={btn} open={open} width={240}>
        <ColorFields value={value} onChange={onChange} swatches={swatches} />
      </Popover>
    </>
  )
}

/** Inline picker body: 2D SV field + hue + value field with HEX / RGB / HSL, optional swatches. */
export function ColorFields({ value, onChange, swatches }: { value: string; onChange: (hex: string) => void; swatches?: string[] }) {
  const [hsv, setHsv] = useState(() => hexToHsv(value))
  // keep hue/saturation when the incoming colour is grey/black (they are undefined there)
  useEffect(() => {
    if (hsvToHex(hsv.h, hsv.s, hsv.v) !== value.toLowerCase()) {
      const n = hexToHsv(value)
      setHsv((p) => ({ h: n.s === 0 || n.v === 0 ? p.h : n.h, s: n.v === 0 ? p.s : n.s, v: n.v }))
    }
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  const field = useRef<HTMLDivElement>(null)
  const set = (n: { h: number; s: number; v: number }) => {
    setHsv(n)
    onChange(hsvToHex(n.h, n.s, n.v))
  }
  return (
    <div className="kn-color">
      <div
        ref={field}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={`saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        className="kn-sv"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
        onPointerDown={(e) => pointerTrack(e, field.current, (x, y) => set({ ...hsv, s: x, v: 1 - y }))}
        onKeyDown={(e) => {
          const st = e.shiftKey ? 0.1 : 0.02
          const k = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key]
          if (k) (e.preventDefault(), set({ ...hsv, s: Math.min(1, Math.max(0, hsv.s + k[0])), v: Math.min(1, Math.max(0, hsv.v + k[1])) }))
        }}
      >
        <i style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: value }} />
      </div>
      <SliderTrack value={hsv.h / 360} track={HUE_TRACK} height={16} aria-label="Hue" bubble={`${Math.round(hsv.h)}°`} onChange={(n) => set({ ...hsv, h: n * 360 })} />
      <ColorValue value={value} onChange={onChange} />
      {swatches && swatches.length > 0 && (
        <div className="kn-swatches">
          {swatches.map((c) => (
            <button key={c} type="button" aria-label={c} title={c} aria-pressed={c.toLowerCase() === value.toLowerCase()} onClick={() => onChange(c)} className={cx("kn-swatch-btn", c.toLowerCase() === value.toLowerCase() && "is-on")} style={{ background: c }} />
          ))}
        </div>
      )}
    </div>
  )
}

function ColorValue({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [fmt, setFmt] = useState<Fmt>("hex")
  const [text, setText] = useState<string | null>(null)
  return (
    <div className="kn-colorval">
      <button type="button" className="kn-colorval-fmt" title="Switch format" onClick={() => setFmt((f) => (f === "hex" ? "rgb" : f === "rgb" ? "hsl" : "hex"))}>
        {fmt.toUpperCase()}
      </button>
      <input
        aria-label={`Colour ${fmt}`}
        spellCheck={false}
        className="kn-colorval-input"
        value={text ?? show(value, fmt)}
        onChange={(e) => {
          setText(e.target.value)
          const hex = parse(e.target.value, fmt)
          if (hex) onChange(hex)
        }}
        onBlur={() => setText(null)}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      />
    </div>
  )
}
