"use client"

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react"
import { createPortal } from "react-dom"
import { useKnopTheme } from "./context"
import { cx, useDismiss } from "./hooks"
import { I } from "./icons"
import { themeToVars } from "./theme"

/** Floating popover anchored to a trigger. Portals into the theme scope (or body, carrying the vars itself),
 *  flips above the trigger when there is no room below. */
/** True when an ancestor (or the element) makes position:fixed relative to itself instead of the viewport. */
function trapsFixed(el: Element | null): boolean {
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    const cs = getComputedStyle(e)
    if (
      cs.transform !== "none" ||
      cs.filter !== "none" ||
      (cs.backdropFilter && cs.backdropFilter !== "none") ||
      ((cs as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter ?? "none") !== "none" ||
      cs.perspective !== "none" ||
      /transform|filter|perspective/.test(cs.willChange) ||
      /paint|layout|strict|content/.test(cs.contain)
    )
      return true
  }
  return false
}

export function Popover({
  anchor,
  open,
  children,
  width,
  align = "start",
  role = "dialog",
}: {
  anchor: RefObject<HTMLElement | null>
  open: boolean
  children: ReactNode
  width?: number
  align?: "start" | "end"
  role?: string
}) {
  const { theme, scopeEl, ground } = useKnopTheme()
  const box = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number; w: number } | null>(null)

  useLayoutEffect(() => {
    if (!open || !anchor.current) return setPos(null)
    const place = () => {
      const r = anchor.current!.getBoundingClientRect()
      const w = width ?? r.width
      const hBox = box.current?.offsetHeight ?? 200
      const below = r.bottom + 6 + hBox < window.innerHeight
      const left = align === "end" ? r.right - w : r.left
      setPos({ top: below ? r.bottom + 6 : Math.max(8, r.top - 6 - hBox), left: Math.max(8, Math.min(left, window.innerWidth - w - 8)), w })
    }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open, anchor, width, align])

  if (!open || typeof document === "undefined") return null
  // render inside the scope (inherits vars, stays inside modals) unless something there would trap
  // position:fixed (a transformed or blurred window) — then portal to <body> carrying the theme vars
  const host = scopeEl && !trapsFixed(scopeEl) ? scopeEl : null
  const vars = host ? {} : (themeToVars(theme, { ground }) as CSSProperties)
  return createPortal(
    <div
      ref={box}
      data-kn-popover
      role={role}
      className={cx("kn-popover kn-scroll", !host && "knop-scope")}
      style={{ ...vars, top: pos?.top ?? 0, left: pos?.left ?? 0, width: pos?.w }}
    >
      {children}
    </div>,
    host ?? document.body,
  )
}

export interface SelectOption<T extends string = string> {
  value: T
  label: string
  icon?: ReactNode
  hint?: string
}

/** Dropdown with a themed popover list. Arrows / Home / End / Enter / Esc / type-ahead. */
export function SelectRow<T extends string = string>({
  label,
  value,
  options,
  onChange,
  full,
  placeholder,
}: {
  label?: string
  value: T
  options: SelectOption<T>[]
  onChange: (v: T) => void
  full?: boolean
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const btn = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  useDismiss(open, () => setOpen(false))
  const current = options.find((o) => o.value === value)

  useEffect(() => {
    if (open) setHi(Math.max(0, options.findIndex((o) => o.value === value)))
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // scroll only the popover, never the page
    const el = list.current?.children[hi] as HTMLElement | undefined
    const box = list.current?.parentElement
    if (!open || !el || !box) return
    if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop - 6
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 6
  }, [hi, open])

  const pick = (o: SelectOption<T>) => {
    onChange(o.value)
    setOpen(false)
    btn.current?.focus()
  }

  return (
    <>
      <button
        ref={btn}
        data-kn-anchor
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) (e.preventDefault(), setOpen(true))
          if (!open) return
          if (e.key === "ArrowDown") (e.preventDefault(), setHi((i) => Math.min(options.length - 1, i + 1)))
          if (e.key === "ArrowUp") (e.preventDefault(), setHi((i) => Math.max(0, i - 1)))
          if (e.key === "Home") (e.preventDefault(), setHi(0))
          if (e.key === "End") (e.preventDefault(), setHi(options.length - 1))
          if (e.key === "Enter" || e.key === " ") (e.preventDefault(), pick(options[hi]))
          if (e.key === "Tab") setOpen(false)
          if (e.key.length === 1 && /\S/.test(e.key)) {
            const k = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()))
            if (k >= 0) setHi(k)
          }
        }}
        className={cx("kn-select", full && "is-full")}
      >
        {label && <span className="kn-dim">{label}</span>}
        <span className="kn-select-cur">
          {current?.icon}
          <span className="kn-ellipsis">{current?.label ?? placeholder ?? value}</span>
          <span className="kn-faint kn-select-caret" style={{ transform: open ? "rotate(180deg)" : undefined }}>
            {I.caret}
          </span>
        </span>
      </button>
      <Popover anchor={btn} open={open} role="presentation">
        <div ref={list} role="listbox" className="kn-options">
          {options.map((o, i) => (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={o.value === value}
              tabIndex={-1}
              onMouseEnter={() => setHi(i)}
              onClick={() => pick(o)}
              className={cx("kn-option", o.value === value && "is-on", i === hi && "is-hi")}
            >
              {o.icon}
              <span className="kn-grow">{o.label}</span>
              {o.hint && <span className="kn-faint">{o.hint}</span>}
              {o.value === value && <span className="kn-accent-ink">{I.check}</span>}
            </button>
          ))}
        </div>
      </Popover>
    </>
  )
}

/** Small menu of actions opened from any trigger element. */
export function Menu({ trigger, items, align = "end" }: { trigger: (p: { onClick: () => void; "aria-expanded": boolean }) => ReactNode; items: ({ label: string; icon?: ReactNode; onSelect: () => void; danger?: boolean } | "-")[]; align?: "start" | "end" }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLSpanElement>(null)
  useDismiss(open, () => setOpen(false))
  return (
    <>
      <span ref={anchor} data-kn-anchor className="kn-inline">
        {trigger({ onClick: () => setOpen((o) => !o), "aria-expanded": open })}
      </span>
      <Popover anchor={anchor} open={open} width={180} align={align} role="menu">
        <div className="kn-options">
          {items.map((it, i) =>
            it === "-" ? (
              <hr key={i} className="kn-divider" />
            ) : (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  it.onSelect()
                }}
                className={cx("kn-option", it.danger && "is-danger")}
              >
                {it.icon}
                <span className="kn-grow">{it.label}</span>
              </button>
            ),
          )}
        </div>
      </Popover>
    </>
  )
}
