"use client"

import type { ButtonHTMLAttributes, ReactNode } from "react"
import { cx } from "./hooks"

export type ButtonVariant = "primary" | "accent" | "ghost" | "danger" | "outline"

export function KnButton({ variant = "ghost", size = "md", children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" }) {
  return (
    <button type="button" className={cx("kn-btn", `is-${variant}`, size === "sm" && "is-sm", className)} {...rest}>
      {children}
    </button>
  )
}

/** Round (or square, `square`) icon button. `active` = pressed / accent. */
export function IconButton({ children, label, active, square, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; label: string; active?: boolean; square?: boolean }) {
  return (
    <button type="button" aria-label={label} aria-pressed={active} title={label} className={cx("kn-ibtn", active && "is-on", square && "is-square", className)} {...rest}>
      {children}
    </button>
  )
}

/** Row of action buttons sharing one well (DialKit "action" controls). */
export function ButtonGroup({ actions, full = true }: { actions: { label: ReactNode; onClick: () => void; icon?: ReactNode; variant?: ButtonVariant; disabled?: boolean }[]; full?: boolean }) {
  return (
    <div className={cx("kn-btngroup", full && "is-full")}>
      {actions.map((a, i) => (
        <KnButton key={i} variant={a.variant ?? "ghost"} onClick={a.onClick} disabled={a.disabled}>
          {a.icon}
          {a.label}
        </KnButton>
      ))}
    </div>
  )
}

/** Keyboard key cap. Pass several keys for a combo. */
export function Kbd({ keys }: { keys: string | string[] }) {
  const list = Array.isArray(keys) ? keys : [keys]
  return (
    <span className="kn-kbds">
      {list.map((k) => (
        <kbd key={k} className="kn-kbd">
          {k}
        </kbd>
      ))}
    </span>
  )
}

/** Small status label. */
export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "danger" | "ok" }) {
  return <span className={cx("kn-badge", `is-${tone}`)}>{children}</span>
}

/** Progress bar (value 0..1) or an indeterminate shimmer when value is undefined. */
export function Progress({ value, label }: { value?: number; label?: string }) {
  return (
    <div className={cx("kn-progress", value === undefined && "is-indet")} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value === undefined ? undefined : Math.round(value * 100)}>
      <span style={value === undefined ? undefined : { width: `${Math.min(1, Math.max(0, value)) * 100}%` }} />
    </div>
  )
}

/** Inline loading spinner using the current text colour. */
export function Spinner({ size = 14 }: { size?: number }) {
  return <span className="kn-spinner" style={{ width: size, height: size }} role="status" aria-label="Loading" />
}
