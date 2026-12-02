"use client"

import { useRef } from "react"
import { cx, pointerTrack } from "./hooks"

/** 3×3 anchor point grid (value 0..8, row-major). */
export function AnchorGrid({ value, onChange, "aria-label": ariaLabel }: { value: number; onChange: (v: number) => void; "aria-label"?: string }) {
  const names = ["top left", "top", "top right", "left", "centre", "right", "bottom left", "bottom", "bottom right"]
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel ?? "Anchor point"}
      className="kn-anchor"
      onKeyDown={(e) => {
        const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key]
        if (d !== undefined) {
          e.preventDefault()
          const n = value + d
          if (n >= 0 && n < 9 && !(Math.abs(d) === 1 && Math.floor(n / 3) !== Math.floor(value / 3))) onChange(n)
        }
      }}
    >
      {names.map((n, i) => (
        <button key={i} type="button" role="radio" aria-checked={i === value} tabIndex={i === value ? 0 : -1} aria-label={n} onClick={() => onChange(i)} className={cx(i === value && "is-on")}>
          <span />
        </button>
      ))}
    </div>
  )
}

/** 2D pad with a draggable point; reports normalised x/y. Arrows move it, Shift for big steps. */
export function Pad({ x, y, onChange, size = 120, "aria-label": ariaLabel }: { x: number; y: number; onChange: (x: number, y: number) => void; size?: number | string; "aria-label"?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const c = (v: number) => Math.min(1, Math.max(0, v))
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel ?? "2D pad"}
      aria-valuetext={`x ${x.toFixed(2)}, y ${y.toFixed(2)}`}
      className="kn-pad"
      style={{ width: size, height: size }}
      onPointerDown={(e) => pointerTrack(e, ref.current, onChange)}
      onDoubleClick={() => onChange(0.5, 0.5)}
      onKeyDown={(e) => {
        const st = e.shiftKey ? 0.1 : 0.02
        const k = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key]
        if (k) (e.preventDefault(), onChange(c(x + k[0]), c(y + k[1])))
      }}
    >
      <i className="kn-pad-v" style={{ left: `${x * 100}%` }} />
      <i className="kn-pad-h" style={{ top: `${y * 100}%` }} />
      <b style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
    </div>
  )
}
