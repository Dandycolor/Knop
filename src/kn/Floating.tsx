"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { cx } from "./hooks"
import { I } from "./icons"

type Corner = "top-right" | "top-left" | "bottom-right" | "bottom-left"

/** Floating panel: drag it by the header, collapse it to a round button, it stays inside the window.
 *  Double-click the header to snap back to its corner. */
export function FloatingPanel({
  title,
  children,
  position = "top-right",
  width = 300,
  defaultOpen = true,
  icon = I.sliders,
  actions,
  offset = 16,
}: {
  title: ReactNode
  children: ReactNode
  position?: Corner
  width?: number
  defaultOpen?: boolean
  icon?: ReactNode
  actions?: ReactNode
  offset?: number
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [d, setD] = useState({ x: 0, y: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const [right, bottom] = [position.endsWith("right"), position.startsWith("bottom")]

  // keep inside the viewport when the window shrinks
  useEffect(() => {
    const fit = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = r.left < 0 ? -r.left : r.right > window.innerWidth ? window.innerWidth - r.right : 0
      const vh = window.visualViewport?.height ?? window.innerHeight
      const dy = r.top < 0 ? -r.top : r.bottom > vh ? Math.max(-r.top, vh - r.bottom) : 0
      if (dx || dy) setD((p) => ({ x: p.x + dx, y: p.y + dy }))
    }
    const vv = window.visualViewport
    window.addEventListener("resize", fit)
    vv?.addEventListener("resize", fit)
    return () => {
      window.removeEventListener("resize", fit)
      vv?.removeEventListener("resize", fit)
    }
  }, [])

  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button,input,[role=slider]")) return
    const sx = e.clientX
    const sy = e.clientY
    const base = d
    const r = ref.current!.getBoundingClientRect()
    const move = (ev: PointerEvent) => {
      const nx = Math.min(window.innerWidth - r.right, Math.max(-r.left, ev.clientX - sx))
      const ny = Math.min(window.innerHeight - r.top - 40, Math.max(-r.top, ev.clientY - sy))
      setD({ x: base.x + nx, y: base.y + ny })
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      document.body.style.cursor = ""
    }
    document.body.style.cursor = "grabbing"
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }

  return (
    <div
      ref={ref}
      className={cx("kn-floating knop-floating", !open && "is-collapsed")}
      style={{
        // mobile: dvh = the visible viewport (100vh runs under the browser toolbars), plus notch / home-bar insets
        [right ? "right" : "left"]: `calc(${offset}px + env(safe-area-inset-${right ? "right" : "left"}, 0px))`,
        [bottom ? "bottom" : "top"]: `calc(${offset}px + env(safe-area-inset-${bottom ? "bottom" : "top"}, 0px))`,
        transform: `translate(${d.x}px, ${d.y}px)`,
        width: open ? `min(${width}px, calc(100vw - ${offset * 2}px))` : undefined,
        maxHeight: `calc(100dvh - ${offset * 2}px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))`,
      }}
    >
      {open ? (
        <section className="kn-panel">
          <header className="kn-panel-head is-drag" onPointerDown={startDrag} onDoubleClick={() => setD({ x: 0, y: 0 })}>
            <h3 className="kn-panel-title">{title}</h3>
            <div className="kn-panel-actions">
              {actions}
              <button type="button" className="kn-ghost-btn" aria-label="Collapse panel" onClick={() => setOpen(false)}>
                {I.minus}
              </button>
            </div>
          </header>
          <div className="kn-panel-body has-head kn-scroll kn-floating-body">{children}</div>
        </section>
      ) : (
        <button type="button" className="kn-floating-fab" aria-label={`Open ${typeof title === "string" ? title : "panel"}`} title={typeof title === "string" ? title : undefined} onClick={() => setOpen(true)}>
          {icon}
        </button>
      )}
    </div>
  )
}
