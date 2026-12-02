"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { cx } from "./hooks"
import { I } from "./icons"

export interface SegmentedOption<T extends string = string> {
  value: T
  label?: ReactNode
  icon?: ReactNode
  title?: string
}

/** Segmented control with a sliding highlight pill. Arrow keys move the selection. */
export function Segmented<T extends string = string>({
  value,
  options,
  onChange,
  full,
  accent,
  "aria-label": ariaLabel,
}: {
  value: T
  options: SegmentedOption<T>[]
  onChange: (v: T) => void
  full?: boolean
  /** Accent fill for the active pill instead of neutral. */
  accent?: boolean
  "aria-label"?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [pill, setPill] = useState({ left: 2, width: 0 })
  const idx = Math.max(0, options.findIndex((o) => o.value === value))

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[idx]
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    // re-measure when fonts load or the container resizes
    const ro = typeof ResizeObserver !== "undefined" && wrap.current ? new ResizeObserver(measure) : null
    if (ro && wrap.current) ro.observe(wrap.current)
    return () => ro?.disconnect()
  }, [idx, options.length, full])

  const move = (d: number) => onChange(options[(idx + d + options.length) % options.length].value)

  return (
    <div
      ref={wrap}
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx("kn-seg", full && "is-full", accent && "is-accent")}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") (e.preventDefault(), move(1))
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") (e.preventDefault(), move(-1))
      }}
    >
      <span aria-hidden className="kn-seg-pill" style={{ left: pill.left, width: pill.width, opacity: pill.width ? 1 : 0 }} />
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.label ? undefined : o.title}
            tabIndex={on ? 0 : -1}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={cx("kn-seg-btn", on && "is-on")}
          >
            {o.icon}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Tab strip (like Hex / OKLCH / P3). */
export function Tabs<T extends string = string>({ value, options, onChange }: { value: T; options: SegmentedOption<T>[]; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="kn-tabs">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="tab" aria-selected={on} onClick={() => onChange(o.value)} className={cx("kn-tab", on && "is-on")}>
            {o.icon}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Classic pill toggle switch. */
export function Toggle({ value, onChange, label, disabled }: { value: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={value} aria-label={label} disabled={disabled} onClick={() => onChange(!value)} className={cx("kn-toggle", value && "is-on")}>
      <span />
    </button>
  )
}

/** Checkbox with a label. `mixed` renders the indeterminate dash. */
export function Checkbox({ checked, onChange, label, mixed }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; mixed?: boolean }) {
  return (
    <label className="kn-check">
      <button type="button" role="checkbox" aria-checked={mixed ? "mixed" : checked} onClick={() => onChange(!checked)} className={cx("kn-check-box", (checked || mixed) && "is-on")}>
        {mixed ? I.minus : checked ? I.check : null}
      </button>
      {label && <span>{label}</span>}
    </label>
  )
}

/** Vertical single-choice list (radio buttons). */
export function RadioList<T extends string = string>({ value, options, onChange, "aria-label": ariaLabel }: { value: T; options: { value: T; label: ReactNode; desc?: ReactNode }[]; onChange: (v: T) => void; "aria-label"?: string }) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="kn-radios">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)} className={cx("kn-radio", on && "is-on")}>
            <span className="kn-radio-dot" />
            <span className="kn-grow">
              <span className="kn-radio-label">{o.label}</span>
              {o.desc && <span className="kn-radio-desc">{o.desc}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Wrapping chips for multi- or single-select tags and presets. */
export function Chips<T extends string = string>({ value, options, onChange, multiple }: { value: T | T[]; options: { value: T; label: ReactNode }[]; onChange: (v: T | T[]) => void; multiple?: boolean }) {
  const sel = Array.isArray(value) ? value : [value]
  return (
    <div className="kn-chips">
      {options.map((o) => {
        const on = sel.includes(o.value)
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => (multiple ? onChange(on ? sel.filter((v) => v !== o.value) : [...sel, o.value]) : onChange(o.value))}
            className={cx("kn-chip", on && "is-on")}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
