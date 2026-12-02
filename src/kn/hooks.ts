"use client"

import { useCallback, useEffect, useRef, type PointerEvent as RPointerEvent } from "react"

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export interface DragInfo {
  dx: number
  dy: number
  startX: number
  startY: number
  event: PointerEvent
}

/** Pointer-drag helper: attach the returned handler to onPointerDown.
 *  Calls onMove with accumulated dx/dy (px) while dragging. */
export function useDrag(onMove: (info: DragInfo) => void, options?: { onStart?: (e: RPointerEvent) => void; onEnd?: () => void; cursor?: string }) {
  const cb = useRef({ onMove, options })
  cb.current = { onMove, options }
  return useCallback((e: RPointerEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    const startX = e.clientX
    const startY = e.clientY
    cb.current.options?.onStart?.(e)
    if (cb.current.options?.cursor) document.body.style.cursor = cb.current.options.cursor
    const move = (ev: PointerEvent) => cb.current.onMove({ dx: ev.clientX - startX, dy: ev.clientY - startY, startX, startY, event: ev })
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      if (cb.current.options?.cursor) document.body.style.cursor = ""
      cb.current.options?.onEnd?.()
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }, [])
}

/** Track pointer position inside an element while the button is held. */
export function pointerTrack(e: RPointerEvent, el: HTMLElement | null, cb: (x: number, y: number) => void, onEnd?: () => void) {
  if (e.button !== 0 || !el) return
  const at = (cx: number, cy: number) => {
    const r = el.getBoundingClientRect()
    cb(clamp01((cx - r.left) / r.width), clamp01((cy - r.top) / r.height))
  }
  at(e.clientX, e.clientY)
  const move = (ev: PointerEvent) => at(ev.clientX, ev.clientY)
  const up = () => {
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", up)
    onEnd?.()
  }
  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", up)
}

/** Close on outside pointer / Escape. Elements marked data-kn-popover / data-kn-anchor count as inside. */
export function useDismiss(open: boolean, onClose: () => void) {
  const fn = useRef(onClose)
  fn.current = onClose
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      if (!t.closest?.("[data-kn-popover]") && !t.closest?.("[data-kn-anchor]")) fn.current()
    }
    const key = (e: KeyboardEvent) => e.key === "Escape" && fn.current()
    window.addEventListener("pointerdown", down, true)
    window.addEventListener("keydown", key)
    return () => {
      window.removeEventListener("pointerdown", down, true)
      window.removeEventListener("keydown", key)
    }
  }, [open])
}

export const cx = (...a: unknown[]) => a.filter((x) => typeof x === "string" && x).join(" ")

/** Decimal places implied by a step (0.01 → 2). */
export const decimalsOf = (step: number) => (step < 1 ? Math.max(0, Math.ceil(-Math.log10(step) - 1e-9)) : 0)
