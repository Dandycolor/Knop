"use client"

import { useRef, useState, type CSSProperties, type ReactNode } from "react"
import { useKnopTheme } from "./context"
import { clamp01, cx, decimalsOf } from "./hooks"
import { Row } from "./Panel"

/** Inset of the thumb from the track edges at value 0 / 1 (px). */
const EDGE = 4
/** px the fill continues past the thumb's trailing edge */
const OVERHANG = 6

interface TrackProps {
  value: number // 0..1
  onChange: (v: number) => void
  /** Track background (default: neutral well). */
  track?: string
  /** Fill of the active part. Default: subtle theme fill on neutral tracks, none on custom tracks. */
  fill?: string
  height?: number
  /** Text overlay inside the track. */
  overlay?: ReactNode
  /** Value shown in the floating bubble while hovering/dragging. */
  bubble?: string
  /** Keyboard step in 0..1 units (Shift ×5). */
  keyStep?: number
  disabled?: boolean
  "aria-label"?: string
  "aria-valuetext"?: string
}

/** Base slider track with a theme-driven thumb (pill/dot, width, radius, auto-hide, ticks).
 *  Arrows nudge, Shift+arrows nudge ×5, Home/End jump to the ends. */
export function SliderTrack({ value, onChange, track, fill, height, overlay, bubble, keyStep = 0.02, disabled, ...aria }: TrackProps) {
  const { theme } = useKnopTheme()
  const ref = useRef<HTMLDivElement>(null)
  const [hot, setHot] = useState(false)
  const [dragging, setDragging] = useState(false)
  const h = height ?? theme.sliderHeight
  const active = hot || dragging

  const tw = theme.thumbShape === "dot" ? theme.thumbWidth + 8 : theme.thumbWidth
  const thumbH = theme.thumbShape === "dot" ? tw : Math.max(10, h * 0.55)
  // Thumb rounding follows the shared control radius minus its inset; 0 means genuinely square.
  const thumbR =
    theme.thumbShape === "dot" ? 999 : theme.ctlRadius === 0 ? 0 : Math.max(2, Math.min(theme.ctlRadius - (h - thumbH) / 2, thumbH / 2))
  const span = `100% - ${tw + 2 * EDGE}px`
  const fillColor = fill ?? (track ? undefined : "var(--kn-slider-fill)")
  // fill end wraps the thumb concentrically
  const fillEndR = theme.thumbShape === "dot" ? Math.min(h / 2, tw / 2 + OVERHANG) : thumbR === 0 ? 0 : Math.min(h / 2, thumbR + OVERHANG)
  const thumbX = `calc(${value} * (${span}) + ${EDGE + tw / 2}px)`

  const setFromX = (clientX: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    onChange(clamp01((clientX - r.left - EDGE - tw / 2) / (r.width - tw - 2 * EDGE)))
  }

  return (
    <div className={cx("kn-slider", active && "is-active", disabled && "is-disabled")} style={{ "--kn-val-o": theme.peekValue && !active ? "0" : "1" } as CSSProperties}>
      <div
        ref={ref}
        role="slider"
        aria-label={aria["aria-label"]}
        aria-valuetext={aria["aria-valuetext"] ?? bubble}
        aria-valuenow={Math.round(value * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        className="kn-track"
        style={{ height: h, background: track }}
        onPointerEnter={() => setHot(true)}
        onPointerLeave={() => setHot(false)}
        onPointerDown={(e) => {
          if (e.button !== 0 || disabled) return
          setDragging(true)
          setFromX(e.clientX)
          const move = (ev: PointerEvent) => setFromX(ev.clientX)
          const up = () => {
            setDragging(false)
            window.removeEventListener("pointermove", move)
            window.removeEventListener("pointerup", up)
          }
          window.addEventListener("pointermove", move)
          window.addEventListener("pointerup", up)
        }}
        onKeyDown={(e) => {
          if (disabled) return
          const st = e.shiftKey ? keyStep * 5 : keyStep
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") (e.preventDefault(), onChange(clamp01(value - st)))
          if (e.key === "ArrowRight" || e.key === "ArrowUp") (e.preventDefault(), onChange(clamp01(value + st)))
          if (e.key === "Home") onChange(0)
          if (e.key === "End") onChange(1)
        }}
      >
        {fillColor && value > 0.001 && (
          <div className="kn-fill" style={{ width: `calc(${value} * (${span}) + ${EDGE + tw + OVERHANG}px)`, background: fillColor, borderRadius: `0 ${fillEndR}px ${fillEndR}px 0` }} />
        )}
        <div aria-hidden className="kn-ticks" style={{ opacity: theme.showTicks && active ? 0.55 : 0 }} />
        {overlay && (
          <div className="kn-track-overlay" style={{ padding: `0 ${Math.round(tw / 2) + 8}px` }}>
            {overlay}
          </div>
        )}
        <div className="kn-thumb-pos" style={{ left: thumbX }}>
          <div className="kn-thumb" style={{ width: tw, height: thumbH, borderRadius: thumbR, opacity: theme.thumbAutoHide && !active ? 0 : 1 }} />
        </div>
      </div>
      {theme.hoverValue && bubble && active && (
        <div className="kn-bubble" style={{ left: `clamp(30px, ${thumbX}, calc(100% - 30px))` }}>
          {bubble}
        </div>
      )}
    </div>
  )
}

export interface SliderProps {
  value: number
  min?: number
  max?: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  fill?: string
  track?: string
  disabled?: boolean
  /** Render label + value inside the track. */
  insideLabel?: string
  /** Render only the value inside the track, right-aligned (split rows). */
  insideValue?: boolean
  "aria-label"?: string
}

/** Value slider (min..max) with the value shown next to / inside the track. */
export function Slider({ value, min = 0, max = 100, step = 1, onChange, format, fill, track, disabled, insideLabel, insideValue, "aria-label": ariaLabel }: SliderProps) {
  const { theme } = useKnopTheme()
  const norm = clamp01((value - min) / (max - min || 1))
  const dec = decimalsOf(step)
  const display = format ? format(value) : value.toFixed(dec)
  const val = <span className="kn-val">{display}</span>
  const body = (
    <SliderTrack
      value={norm}
      aria-label={ariaLabel ?? insideLabel}
      fill={fill}
      track={track}
      disabled={disabled}
      bubble={display}
      keyStep={Math.max(step / (max - min || 1), 0.001)}
      overlay={
        insideLabel !== undefined ? (
          theme.insideCenter ? (
            <>
              <span className="kn-track-label is-center">{insideLabel}</span>
              <span className="kn-push">{val}</span>
            </>
          ) : (
            <>
              <span className="kn-track-label">{insideLabel}</span>
              {val}
            </>
          )
        ) : insideValue ? (
          <span className="kn-push">{val}</span>
        ) : undefined
      }
      onChange={(n) => {
        const raw = min + n * (max - min)
        let v = Math.round(raw / step) * step
        if (v === value && raw !== value) v = value + Math.sign(raw - value) * step
        onChange(+Math.min(max, Math.max(min, v)).toFixed(dec + 2))
      }}
    />
  )
  if (insideLabel !== undefined || insideValue) return body
  return (
    <div className="kn-slider-row">
      <div className="kn-grow">{body}</div>
      <span className="kn-slider-out">{display}</span>
    </div>
  )
}

/** Label + slider row that follows the theme's label mode (outside / inside / split). */
export function SliderRow({ label, hint, ...props }: Omit<SliderProps, "insideLabel" | "insideValue" | "aria-label"> & { label: string; hint?: string }) {
  const { theme } = useKnopTheme()
  if (theme.labelMode === "inside") return <Slider insideLabel={label} aria-label={label} {...props} />
  if (theme.labelMode === "split")
    return (
      <Row label={label} hint={hint}>
        <Slider insideValue aria-label={label} {...props} />
      </Row>
    )
  return (
    <Row label={label} hint={hint}>
      <Slider aria-label={label} {...props} />
    </Row>
  )
}

/** Two-thumb range slider (min..max). */
export function RangeSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  format,
  "aria-label": ariaLabel,
}: {
  value: [number, number]
  min?: number
  max?: number
  step?: number
  onChange: (v: [number, number]) => void
  format?: (v: number) => string
  "aria-label"?: string
}) {
  const { theme } = useKnopTheme()
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<0 | 1 | null>(null)
  const h = theme.sliderHeight
  const tw = theme.thumbShape === "dot" ? theme.thumbWidth + 8 : theme.thumbWidth
  const thumbH = theme.thumbShape === "dot" ? tw : Math.max(10, h * 0.55)
  const n = (v: number) => clamp01((v - min) / (max - min || 1))
  const span = `100% - ${tw + 2 * EDGE}px`
  const x = (v: number) => `calc(${n(v)} * (${span}) + ${EDGE + tw / 2}px)`
  const snap = (raw: number) => Math.min(max, Math.max(min, Math.round(raw / step) * step))
  const fmt = (v: number) => (format ? format(v) : v.toFixed(decimalsOf(step)))
  const valAt = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect()
    return min + clamp01((clientX - r.left - EDGE - tw / 2) / (r.width - tw - 2 * EDGE)) * (max - min)
  }
  const set = (i: 0 | 1, v: number) => {
    const next: [number, number] = [...value]
    next[i] = snap(v)
    if (next[0] > next[1]) next[i === 0 ? 1 : 0] = next[i]
    onChange(next)
  }
  return (
    <div className="kn-slider-row">
      <span className="kn-slider-out is-left">{fmt(value[0])}</span>
      <div
        ref={ref}
        className="kn-track kn-grow"
        role="group"
        aria-label={ariaLabel}
        style={{ height: h }}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          const v = valAt(e.clientX)
          const i: 0 | 1 = Math.abs(v - value[0]) <= Math.abs(v - value[1]) ? 0 : 1
          setActive(i)
          set(i, v)
          const move = (ev: PointerEvent) => set(i, valAt(ev.clientX))
          const up = () => {
            setActive(null)
            window.removeEventListener("pointermove", move)
            window.removeEventListener("pointerup", up)
          }
          window.addEventListener("pointermove", move)
          window.addEventListener("pointerup", up)
        }}
      >
        <div className="kn-fill" style={{ left: x(value[0]), width: `calc(${x(value[1])} - ${x(value[0])})`, background: "var(--kn-slider-fill)" }} />
        {([0, 1] as const).map((i) => (
          <div
            key={i}
            role="slider"
            tabIndex={0}
            aria-label={i === 0 ? "Minimum" : "Maximum"}
            aria-valuenow={value[i]}
            aria-valuemin={min}
            aria-valuemax={max}
            className="kn-thumb-pos"
            style={{ left: x(value[i]) }}
            onKeyDown={(e) => {
              const st = step * (e.shiftKey ? 10 : 1)
              if (e.key === "ArrowLeft" || e.key === "ArrowDown") (e.preventDefault(), set(i, value[i] - st))
              if (e.key === "ArrowRight" || e.key === "ArrowUp") (e.preventDefault(), set(i, value[i] + st))
            }}
          >
            <div className={cx("kn-thumb", active === i && "is-hot")} style={{ width: tw, height: thumbH, borderRadius: theme.thumbShape === "dot" ? 999 : Math.max(2, theme.ctlRadius - (h - thumbH) / 2) }} />
          </div>
        ))}
      </div>
      <span className="kn-slider-out">{fmt(value[1])}</span>
    </div>
  )
}

export const HUE_TRACK =
  "linear-gradient(90deg, #ff004c 0%, #ff8a00 14%, #ffe600 28%, #3dff5a 42%, #00e0ff 57%, #3a6bff 71%, #b44bff 85%, #ff4bd8 100%)"

/** Hue picker row: label on the left, rainbow track with only a thumb and a value bubble — no text inside the track,
 *  whatever the theme's label mode is (a gradient isn't a value bar). Value in degrees, 0–360 by default. */
export function HueRow({ label = "Hue", hint, value, onChange, min = 0, max = 360, step = 1 }: { label?: string; hint?: string; value: number; onChange: (deg: number) => void; min?: number; max?: number; step?: number }) {
  const span = max - min || 1
  return (
    <Row label={label} hint={hint}>
      <SliderTrack
        value={clamp01((value - min) / span)}
        track={HUE_TRACK}
        aria-label={label}
        bubble={`${Math.round(value)}°`}
        keyStep={Math.max(step / span, 0.001)}
        onChange={(n) => onChange(Math.round((min + n * span) / step) * step)}
      />
    </Row>
  )
}
