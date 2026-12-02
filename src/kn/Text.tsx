"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { cx } from "./hooks"
import { I } from "./icons"

/** Single-line text input in a well. `prefix` / `suffix` render inside the field. */
export function TextField({
  value,
  onChange,
  placeholder,
  prefix,
  suffix,
  "aria-label": ariaLabel,
  onEnter,
  invalid,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  prefix?: ReactNode
  suffix?: ReactNode
  "aria-label"?: string
  onEnter?: () => void
  invalid?: boolean
}) {
  return (
    <label className={cx("kn-field", invalid && "is-invalid")}>
      {prefix && <span className="kn-faint">{prefix}</span>}
      <input aria-label={ariaLabel} aria-invalid={invalid || undefined} value={value} placeholder={placeholder} spellCheck={false} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onEnter?.()} />
      {suffix && <span className="kn-faint">{suffix}</span>}
    </label>
  )
}

/** Auto-growing multi-line text (DialKit "text" control). */
export function TextArea({ value, onChange, placeholder, rows = 2, maxRows = 10, "aria-label": ariaLabel }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; maxRows?: number; "aria-label"?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "auto"
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 18
    el.style.height = `${Math.min(el.scrollHeight, lh * maxRows + 20)}px`
  }, [value, maxRows])
  return <textarea ref={ref} aria-label={ariaLabel} rows={rows} className="kn-textarea kn-scroll" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
}

/** Search field with a clear button. */
export function SearchField({ value, onChange, placeholder = "Search", "aria-label": ariaLabel }: { value: string; onChange: (v: string) => void; placeholder?: string; "aria-label"?: string }) {
  return (
    <label className="kn-field is-search">
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className="kn-faint">
        <circle cx="5.6" cy="5.6" r="3.8" />
        <path d="M8.5 8.5 11.5 11.5" />
      </svg>
      <input type="search" aria-label={ariaLabel ?? placeholder} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === "Escape" && onChange("")} />
      {value && (
        <button type="button" className="kn-ghost-btn" aria-label="Clear" onClick={() => onChange("")}>
          {I.close}
        </button>
      )}
    </label>
  )
}

/** Inline-editable label: shows text, double-click (or Enter) to rename. */
export function EditableText({ value, onChange, "aria-label": ariaLabel }: { value: string; onChange: (v: string) => void; "aria-label"?: string }) {
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState(value)
  if (edit)
    return (
      <input
        autoFocus
        aria-label={ariaLabel ?? "Name"}
        className="kn-editable is-editing"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={() => {
          if (draft.trim()) onChange(draft.trim())
          setEdit(false)
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur()
          if (e.key === "Escape") (setDraft(value), setEdit(false))
        }}
      />
    )
  return (
    <button
      type="button"
      className="kn-editable"
      title="Double-click to rename"
      onDoubleClick={() => (setDraft(value), setEdit(true))}
      onKeyDown={(e) => e.key === "Enter" && (setDraft(value), setEdit(true))}
    >
      {value}
    </button>
  )
}
