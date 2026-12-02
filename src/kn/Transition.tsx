"use client"

import { useEffect, useRef, useState } from "react"
import { cx, pointerTrack } from "./hooks"
import { I } from "./icons"
import { SelectRow } from "./Select"
import { Segmented } from "./Segmented"
import { SliderRow } from "./Slider"

/* ---------------- model ---------------- */

export type Bezier = [number, number, number, number]
export type EasingValue = { type: "easing"; duration: number; ease: Bezier }
export type SpringValue = { type: "spring"; visualDuration: number; bounce: number }
export type PhysicsValue = { type: "physics"; stiffness: number; damping: number; mass: number }
export type TransitionValue = EasingValue | SpringValue | PhysicsValue

export const EASINGS: Record<string, Bezier> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
  "out-quart": [0.25, 1, 0.5, 1],
  "out-expo": [0.16, 1, 0.3, 1],
  "in-out-quart": [0.76, 0, 0.24, 1],
  "out-back": [0.34, 1.56, 0.64, 1],
}

/** Spring constants from perceptual params (the same mapping Motion uses). */
export function springPhysics(v: SpringValue | PhysicsValue): { stiffness: number; damping: number; mass: number } {
  if (v.type === "physics") return v
  const root = (2 * Math.PI) / (Math.max(0.05, v.visualDuration) * 1.2)
  const stiffness = root * root
  return { stiffness, damping: 2 * Math.min(1, Math.max(0.05, 1 - v.bounce)) * Math.sqrt(stiffness), mass: 1 }
}

/** Spring position 0 → 1 (may overshoot) at time t seconds, starting at rest. */
export function springAt(t: number, p: { stiffness: number; damping: number; mass: number }): number {
  if (t <= 0) return 0
  const w0 = Math.sqrt(p.stiffness / p.mass)
  const z = p.damping / (2 * Math.sqrt(p.stiffness * p.mass))
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z)
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t))
  }
  if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t)
  const wd = w0 * Math.sqrt(z * z - 1)
  const r1 = -z * w0 + wd
  const r2 = -z * w0 - wd
  return 1 + (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r1 - r2)
}

/** Time (s) after which the spring stays within 0.5% of its target. */
export function springDuration(p: { stiffness: number; damping: number; mass: number }): number {
  for (let t = 0.02; t < 10; t += 0.01) {
    let settled = true
    for (let k = t; k < t + 0.5; k += 0.02) if (Math.abs(springAt(k, p) - 1) > 0.005) (settled = false)
    if (settled) return +t.toFixed(2)
  }
  return 10
}

/** y of a cubic bezier at x (0..1). */
export function bezierAt(x: number, [x1, y1, x2, y2]: Bezier): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t
  const by = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t
  let lo = 0
  let hi = 1
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (bx(mid) < x) lo = mid
    else hi = mid
  }
  return by((lo + hi) / 2)
}

/** Duration in seconds and a progress function for any transition value. */
export function sampleTransition(v: TransitionValue): { duration: number; at: (p: number) => number } {
  if (v.type === "easing") return { duration: v.duration, at: (p) => bezierAt(p, v.ease) }
  const ph = springPhysics(v)
  const duration = springDuration(ph)
  return { duration, at: (p) => springAt(p * duration, ph) }
}

/** CSS for the transition: cubic-bezier() for easings, a linear() approximation for springs. */
export function transitionToCss(v: TransitionValue): { duration: string; easing: string } {
  if (v.type === "easing") return { duration: `${Math.round(v.duration * 1000)}ms`, easing: `cubic-bezier(${v.ease.join(", ")})` }
  const s = sampleTransition(v)
  const pts = Array.from({ length: 41 }, (_, i) => +s.at(i / 40).toFixed(4))
  return { duration: `${Math.round(s.duration * 1000)}ms`, easing: `linear(${pts.join(", ")})` }
}

/* ---------------- UI ---------------- */

/** Curve preview. Easing mode exposes two draggable handles. */
function Curve({ value, onBezier }: { value: TransitionValue; onBezier?: (b: Bezier) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const W = 200
  const H = 120
  const PAD = 18
  const s = sampleTransition(value)
  // vertical range covers overshoot
  const ys = Array.from({ length: 81 }, (_, i) => s.at(i / 80))
  const yMin = Math.min(0, ...ys, value.type === "easing" ? Math.min(value.ease[1], value.ease[3]) : 0)
  const yMax = Math.max(1, ...ys, value.type === "easing" ? Math.max(value.ease[1], value.ease[3]) : 1)
  const X = (x: number) => PAD + x * (W - 2 * PAD)
  const Y = (y: number) => H - PAD - ((y - yMin) / (yMax - yMin)) * (H - 2 * PAD)
  const d = ys.map((y, i) => `${i ? "L" : "M"}${X(i / 80).toFixed(1)} ${Y(y).toFixed(1)}`).join(" ")
  const drag = (k: 0 | 1) => (e: React.PointerEvent) => {
    if (value.type !== "easing" || !onBezier) return
    e.stopPropagation()
    const b = value.ease
    pointerTrack(e, box.current, (nx, ny) => {
      const x = Math.min(1, Math.max(0, (nx * W - PAD) / (W - 2 * PAD)))
      const y = yMin + ((H - PAD - ny * H) / (H - 2 * PAD)) * (yMax - yMin)
      const nb: Bezier = [...b]
      nb[k * 2] = +x.toFixed(2)
      nb[k * 2 + 1] = +Math.min(2, Math.max(-1, y)).toFixed(2)
      onBezier(nb)
    })
  }
  return (
    <div ref={box} className="kn-curve">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <line x1={X(0)} y1={Y(1)} x2={X(1)} y2={Y(1)} className="kn-curve-guide" />
        <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(0)} className="kn-curve-guide" />
        {value.type === "easing" && (
          <>
            <line x1={X(0)} y1={Y(0)} x2={X(value.ease[0])} y2={Y(value.ease[1])} className="kn-curve-arm" />
            <line x1={X(1)} y1={Y(1)} x2={X(value.ease[2])} y2={Y(value.ease[3])} className="kn-curve-arm" />
          </>
        )}
        <path d={d} className="kn-curve-line" />
      </svg>
      {value.type === "easing" &&
        ([0, 1] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-label={`Handle ${k + 1}`}
            className="kn-curve-handle"
            style={{ left: `${(X(value.ease[k * 2]) / W) * 100}%`, top: `${(Y(value.ease[k * 2 + 1]) / H) * 100}%` }}
            onPointerDown={drag(k)}
          />
        ))}
    </div>
  )
}

/** Animated preview: a dot travelling along a track with the given transition. */
export function TransitionPreview({ value }: { value: TransitionValue }) {
  const [p, setP] = useState(0)
  const raf = useRef(0)
  const play = () => {
    cancelAnimationFrame(raf.current)
    const s = sampleTransition(value)
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1000 / s.duration)
      setP(s.at(k))
      if (k < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  useEffect(play, [JSON.stringify(value)]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="kn-tpreview">
      <button type="button" className="kn-ibtn" aria-label="Replay" title="Replay" onClick={play}>
        {I.play}
      </button>
      <div className="kn-tpreview-track">
        <i style={{ left: `calc(${p} * (100% - 22px))` }} />
      </div>
    </div>
  )
}

/** Easing / Spring / Physics editor with curve, presets and live preview (DialKit's transition control). */
export function TransitionEditor({ value, onChange }: { value: TransitionValue; onChange: (v: TransitionValue) => void }) {
  const preset = value.type === "easing" ? Object.entries(EASINGS).find(([, b]) => b.join() === value.ease.join())?.[0] ?? "custom" : "custom"
  const toMode = (m: TransitionValue["type"]) => {
    if (m === value.type) return
    const dur = sampleTransition(value).duration
    if (m === "easing") onChange({ type: "easing", duration: +Math.min(2, dur).toFixed(2), ease: EASINGS["out-expo"] })
    if (m === "spring") onChange({ type: "spring", visualDuration: +Math.min(1.5, Math.max(0.1, dur * 0.6)).toFixed(2), bounce: 0.2 })
    if (m === "physics") onChange({ type: "physics", ...springPhysics(value.type === "spring" ? value : { type: "spring", visualDuration: 0.4, bounce: 0.2 }) })
  }
  return (
    <div className="kn-transition">
      <Segmented
        full
        value={value.type}
        onChange={toMode}
        options={[
          { value: "easing", label: "Easing" },
          { value: "spring", label: "Spring" },
          { value: "physics", label: "Physics" },
        ]}
        aria-label="Transition type"
      />
      <Curve value={value} onBezier={(ease) => value.type === "easing" && onChange({ ...value, ease })} />
      {value.type === "easing" && (
        <>
          <SelectRow
            full
            label="Curve"
            value={preset}
            onChange={(k) => k !== "custom" && onChange({ ...value, ease: EASINGS[k] })}
            options={[...Object.keys(EASINGS).map((k) => ({ value: k, label: k })), ...(preset === "custom" ? [{ value: "custom", label: `custom (${value.ease.join(", ")})` }] : [])]}
          />
          <SliderRow label="Duration" value={value.duration} min={0.05} max={3} step={0.05} onChange={(duration) => onChange({ ...value, duration })} format={(v) => `${v.toFixed(2)}s`} />
        </>
      )}
      {value.type === "spring" && (
        <>
          <SliderRow label="Duration" value={value.visualDuration} min={0.05} max={2} step={0.01} onChange={(visualDuration) => onChange({ ...value, visualDuration })} format={(v) => `${v.toFixed(2)}s`} />
          <SliderRow label="Bounce" value={value.bounce} min={0} max={0.95} step={0.01} onChange={(bounce) => onChange({ ...value, bounce })} format={(v) => v.toFixed(2)} />
        </>
      )}
      {value.type === "physics" && (
        <>
          <SliderRow label="Stiffness" value={value.stiffness} min={1} max={1000} step={1} onChange={(stiffness) => onChange({ ...value, stiffness })} />
          <SliderRow label="Damping" value={value.damping} min={0} max={100} step={0.5} onChange={(damping) => onChange({ ...value, damping })} format={(v) => v.toFixed(1)} />
          <SliderRow label="Mass" value={value.mass} min={0.1} max={10} step={0.1} onChange={(mass) => onChange({ ...value, mass })} format={(v) => v.toFixed(1)} />
        </>
      )}
      <TransitionPreview value={value} />
      <p className={cx("kn-caption")}>
        {value.type === "easing" ? `${value.duration}s · cubic-bezier(${value.ease.join(", ")})` : `settles in ${sampleTransition(value).duration}s`}
      </p>
    </div>
  )
}
