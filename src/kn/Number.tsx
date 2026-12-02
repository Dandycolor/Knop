"use client"

import { useRef, useState, type ReactNode } from "react"
import { decimalsOf, useDrag } from "./hooks"
import { I } from "./icons"

const clampTo = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Number field whose label scrubs the value when dragged; click the number to type.
 *  Shift while scrubbing = fine steps. */
export function ScrubField({
  label,
  value,
  min = -Infinity,
  max = Infinity,
  step = 0.01,
  onChange,
  unit,
  icon,
}: {
  label?: ReactNode
  value: number
  min?: number
  max?: number
  step?: number
  onChange: (v: number) => void
  unit?: string
  icon?: ReactNode
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const start = useRef(value)
  const dec = decimalsOf(step)

  const onPointerDown = useDrag(
    ({ dx, event }) => {
      const range = max - min
      const perPx = Number.isFinite(range) ? range / 240 : step * 2
      const raw = start.current + dx * perPx * (event.shiftKey ? 0.1 : 1)
      onChange(clampTo(+(Math.round(raw / step) * step).toFixed(dec), min, max))
    },
    { onStart: () => (start.current = value), cursor: "ew-resize" },
  )

  const commit = () => {
    const v = parseFloat(draft)
    if (!Number.isNaN(v)) onChange(clampTo(v, min, max))
    setEditing(false)
  }

  return (
    <div className="kn-scrub">
      <button type="button" aria-label={`Scrub ${typeof label === "string" ? label : "value"}`} title="Drag to change" onPointerDown={onPointerDown} className="kn-scrub-handle">
        {icon ?? label}
      </button>
      {editing ? (
        <input
          autoFocus
          inputMode="decimal"
          className="kn-scrub-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit()
            if (e.key === "Escape") setEditing(false)
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault()
              const v = clampTo((parseFloat(draft) || 0) + (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1), min, max)
              setDraft(v.toFixed(dec))
              onChange(v)
            }
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(value.toFixed(dec))
            setEditing(true)
          }}
          className="kn-scrub-value"
        >
          {value.toFixed(dec)}
          {unit && <span className="kn-faint"> {unit}</span>}
        </button>
      )}
    </div>
  )
}

/** − value + stepper. Hold a button to repeat. */
export function Stepper({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  format,
  "aria-label": ariaLabel,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  format?: (v: number) => string
  "aria-label"?: string
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const cur = useRef(value)
  cur.current = value
  const dec = decimalsOf(step)
  const bump = (d: number) => onChange(clampTo(+(cur.current + d * step).toFixed(dec), min, max))
  const hold = (d: number) => {
    bump(d)
    const rep = (delay: number) => {
      timer.current = setTimeout(() => {
        bump(d)
        rep(Math.max(40, delay * 0.8))
      }, delay)
    }
    rep(380)
  }
  const stop = () => clearTimeout(timer.current)
  return (
    <div className="kn-stepper" role="group" aria-label={ariaLabel}>
      <button type="button" aria-label="Decrease" disabled={value <= min} onPointerDown={() => hold(-1)} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => e.key === "Enter" && bump(-1)}>
        {I.minus}
      </button>
      <span className="kn-stepper-val" aria-live="polite">
        {format ? format(value) : value.toFixed(dec)}
      </span>
      <button type="button" aria-label="Increase" disabled={value >= max} onPointerDown={() => hold(1)} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => e.key === "Enter" && bump(1)}>
        {I.plus}
      </button>
    </div>
  )
}

/** Rotary dial (270°). Drag vertically to turn; arrows work too. */
export function Dial({ value, onChange, size = 44, label }: { value: number; onChange: (v: number) => void; size?: number; label?: string }) {
  const start = useRef(value)
  const angle = -135 + value * 270
  const onPointerDown = useDrag(({ dy, event }) => onChange(Math.min(1, Math.max(0, start.current - (dy / 120) * (event.shiftKey ? 0.2 : 1)))), {
    onStart: () => (start.current = value),
    cursor: "ns-resize",
  })
  const r = 15.5
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => {
      const rad = ((a - 90) * Math.PI) / 180
      return `${20 + r * Math.cos(rad)} ${20 + r * Math.sin(rad)}`
    }
    return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`
  }
  return (
    <div className="kn-dial-wrap">
      <div
        role="slider"
        aria-label={label ?? "Dial"}
        aria-valuenow={Math.round(value * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={(e) => {
          const st = e.shiftKey ? 0.01 : 0.05
          if (e.key === "ArrowUp" || e.key === "ArrowRight") (e.preventDefault(), onChange(Math.min(1, value + st)))
          if (e.key === "ArrowDown" || e.key === "ArrowLeft") (e.preventDefault(), onChange(Math.max(0, value - st)))
        }}
        className="kn-dial"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 40 40">
          <path d={arc(-135, 135)} fill="none" stroke="var(--kn-faint)" strokeWidth="2.5" strokeLinecap="round" opacity={0.5} />
          {value > 0.004 && <path d={arc(-135, angle)} fill="none" stroke="var(--kn-accent)" strokeWidth="2.5" strokeLinecap="round" />}
        </svg>
        <div className="kn-dial-hand" style={{ transform: `rotate(${angle}deg)` }}>
          <i style={{ height: size * 0.28, transform: `translateY(-${size * 0.2}px)` }} />
        </div>
      </div>
      {label && <span className="kn-dial-label">{label}</span>}
    </div>
  )
}
