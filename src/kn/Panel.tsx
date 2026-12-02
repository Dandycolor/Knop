"use client"

import { useState, type CSSProperties, type ReactNode } from "react"
import { useKnopTheme } from "./context"
import { cx } from "./hooks"
import { I } from "./icons"

/** Glassy panel container — the base surface of the kit. */
export function Panel({
  title,
  onClose,
  actions,
  children,
  className,
  width,
  style,
  headClassName,
}: {
  /** Extra class on the header — e.g. a host app's drag handle */
  headClassName?: string
  title?: ReactNode
  onClose?: () => void
  /** Extra header buttons, left of the close button */
  actions?: ReactNode
  children: ReactNode
  className?: string
  width?: number | string
  style?: CSSProperties
}) {
  const head = title !== undefined || onClose || actions
  return (
    <section className={cx("kn-panel", className)} style={{ width, ...style }}>
      {head && (
        <header className={cx("kn-panel-head", headClassName)}>
          <h3 className="kn-panel-title">{title}</h3>
          <div className="kn-panel-actions">
            {actions}
            {onClose && (
              <button type="button" onClick={onClose} aria-label="Close panel" className="kn-ghost-btn">
                {I.close}
              </button>
            )}
          </div>
        </header>
      )}
      <div className={cx("kn-panel-body", head && "has-head")}>{children}</div>
    </section>
  )
}

/** Label + control row. In the theme's split label mode it becomes a strict grid. */
export function Row({ label, children, hint }: { label: ReactNode; children: ReactNode; hint?: string }) {
  const { theme } = useKnopTheme()
  return (
    <div className={cx("kn-row", theme.labelMode === "split" && "is-split")} title={hint}>
      <span className="kn-row-label">{label}</span>
      <div className="kn-row-ctl">{children}</div>
    </div>
  )
}

/** Collapsible folder with sliding content and an optional reset action on hover. */
export function Folder({
  title,
  children,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  onReset,
}: {
  title: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onReset?: () => void
}) {
  const [inner, setInner] = useState(defaultOpen)
  const open = openProp ?? inner
  const toggle = () => {
    setInner(!open)
    onOpenChange?.(!open)
  }
  return (
    <div className={cx("kn-folder", open && "is-open")}>
      <div className="kn-folder-head">
        <button type="button" onClick={toggle} aria-expanded={open} className="kn-folder-title">
          {title}
        </button>
        <div className="kn-folder-tools">
          {onReset && (
            <button type="button" onClick={onReset} aria-label="Reset" className="kn-ghost-btn kn-folder-reset">
              {I.reset}
            </button>
          )}
          <button type="button" onClick={toggle} aria-label={open ? "Collapse" : "Expand"} className="kn-ghost-btn kn-folder-caret">
            {I.chevronDown}
          </button>
        </div>
      </div>
      <div className="kn-folder-body">
        <div>
          <div className="kn-stack">{children}</div>
        </div>
      </div>
    </div>
  )
}

/** List item row with icon and chevron (action list). */
export function ListRow({
  icon,
  label,
  onClick,
  trailing,
  active,
}: {
  icon?: ReactNode
  label: ReactNode
  onClick?: () => void
  trailing?: ReactNode
  active?: boolean
}) {
  return (
    <button type="button" onClick={onClick} className={cx("kn-listrow", active && "is-on")}>
      {icon && <span className="kn-dim">{icon}</span>}
      <span className="kn-grow">{label}</span>
      {trailing ?? <span className="kn-faint">{I.chevronRight}</span>}
    </button>
  )
}

/** Key-value static row (metadata). */
export function MetaRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="kn-meta">
      <span className="kn-dim">{label}</span>
      <span>{value}</span>
    </div>
  )
}

export function Divider() {
  return <hr className="kn-divider" />
}

/** Small faint caption under a group of controls. */
export function Caption({ children, center }: { children: ReactNode; center?: boolean }) {
  return <p className={cx("kn-caption", center && "is-center")}>{children}</p>
}

/** Uppercase section label inside a panel. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="kn-section-label">{children}</p>
}
