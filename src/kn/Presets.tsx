"use client"

import { useRef, useState, type ReactNode } from "react"
import { cx, useDismiss } from "./hooks"
import { I } from "./icons"
import { Popover } from "./Select"

export interface PresetItem {
  id: string
  name: string
  /** built-in presets can't be renamed, overwritten or deleted */
  locked?: boolean
  /** small preview (colour, gradient) shown as a dot */
  swatch?: string
}

/** Preset / version switcher: pick, save over, save as new, duplicate, rename, delete.
 *  Stateless — the parent owns the list (and persistence). */
export function PresetBar({
  items,
  activeId,
  modified,
  onSelect,
  onSave,
  onSaveAs,
  onRename,
  onDelete,
  onDuplicate,
  extra,
}: {
  items: PresetItem[]
  activeId: string | null
  /** current values differ from the active preset */
  modified?: boolean
  onSelect: (id: string) => void
  onSave?: (id: string) => void
  onSaveAs?: (name: string) => void
  onRename?: (id: string, name: string) => void
  onDelete?: (id: string) => void
  onDuplicate?: (id: string) => void
  /** extra buttons on the right */
  extra?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [naming, setNaming] = useState(false)
  const [draft, setDraft] = useState("")
  const btn = useRef<HTMLButtonElement>(null)
  useDismiss(open, () => {
    setOpen(false)
    setRenaming(null)
    setNaming(false)
  })
  const active = items.find((i) => i.id === activeId)
  const uniq = (base: string) => {
    let n = base
    for (let k = 2; items.some((i) => i.name === n); k++) n = `${base} ${k}`
    return n
  }
  const startSaveAs = () => {
    setDraft(uniq(active ? `${active.name} copy` : "My theme"))
    setNaming(true)
    setOpen(true)
  }

  return (
    <div className="kn-presets">
      <button ref={btn} data-kn-anchor type="button" aria-haspopup="listbox" aria-expanded={open} className="kn-select is-full" onClick={() => setOpen((o) => !o)}>
        <span className="kn-select-cur is-start">
          {active?.swatch && <span className="kn-preset-dot" style={{ background: active.swatch }} />}
          <span className="kn-ellipsis">{active?.name ?? "Unsaved"}</span>
          {modified && <span className="kn-modified" title="Modified" aria-label="modified" />}
        </span>
        <span className="kn-faint">{I.caret}</span>
      </button>
      {onSave && active && !active.locked && (
        <button type="button" className="kn-ibtn is-square" disabled={!modified} title="Save changes" aria-label="Save changes" onClick={() => onSave(active.id)}>
          {I.check}
        </button>
      )}
      {onSaveAs && (
        <button type="button" data-kn-anchor className="kn-ibtn is-square" title="Save as new" aria-label="Save as new" onClick={startSaveAs}>
          {I.plus}
        </button>
      )}
      {extra}
      <Popover anchor={btn} open={open} role="presentation">
        <div role="listbox" className="kn-options">
          {items.map((it) => (
            <div key={it.id} className={cx("kn-option kn-preset-row", it.id === activeId && "is-on")}>
              {renaming === it.id ? (
                <input
                  autoFocus
                  className="kn-editable is-editing kn-grow"
                  aria-label="Preset name"
                  value={draft}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && draft.trim()) (onRename?.(it.id, draft.trim()), setRenaming(null))
                    if (e.key === "Escape") setRenaming(null)
                  }}
                  onBlur={() => (draft.trim() && onRename?.(it.id, draft.trim()), setRenaming(null))}
                />
              ) : (
                <button
                  type="button"
                  role="option"
                  aria-selected={it.id === activeId}
                  className="kn-preset-pick"
                  onClick={() => {
                    onSelect(it.id)
                    setOpen(false)
                  }}
                >
                  {it.swatch && <span className="kn-preset-dot" style={{ background: it.swatch }} />}
                  <span className="kn-grow kn-ellipsis">{it.name}</span>
                  {it.locked && <span className="kn-faint kn-tiny">built-in</span>}
                </button>
              )}
              <span className="kn-preset-tools">
                {onDuplicate && (
                  <button type="button" className="kn-ghost-btn" title="Duplicate" aria-label={`Duplicate ${it.name}`} onClick={() => onDuplicate(it.id)}>
                    {I.copy}
                  </button>
                )}
                {onRename && !it.locked && (
                  <button type="button" className="kn-ghost-btn" title="Rename" aria-label={`Rename ${it.name}`} onClick={() => (setDraft(it.name), setRenaming(it.id))}>
                    {I.pen}
                  </button>
                )}
                {onDelete && !it.locked && (
                  <button type="button" className="kn-ghost-btn is-danger" title="Delete" aria-label={`Delete ${it.name}`} onClick={() => onDelete(it.id)}>
                    {I.trash}
                  </button>
                )}
              </span>
            </div>
          ))}
          {naming && (
            <div className="kn-option kn-preset-row is-new">
              <input
                autoFocus
                className="kn-editable is-editing kn-grow"
                aria-label="New preset name"
                value={draft}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && draft.trim()) (onSaveAs?.(draft.trim()), setNaming(false), setOpen(false))
                  if (e.key === "Escape") setNaming(false)
                }}
              />
              <button type="button" className="kn-ghost-btn" aria-label="Save" onClick={() => draft.trim() && (onSaveAs?.(draft.trim()), setNaming(false), setOpen(false))}>
                {I.check}
              </button>
            </div>
          )}
        </div>
      </Popover>
    </div>
  )
}
