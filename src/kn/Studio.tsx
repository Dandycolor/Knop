"use client"

/* Theme studio, shipped in the package so any app can embed it:
   pick a theme (project file, built-in or saved), edit it live, save / save as / duplicate / rename / delete,
   import & export, and — when the host gives a writer — save straight into the project's theme file. */

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { KnButton } from "./Buttons"
import { ColorPicker } from "./Color"
import { useKnopTheme, KnopScope } from "./context"
import { FloatingPanel } from "./Floating"
import { ScrubField } from "./Number"
import { Caption, Folder, Panel, Row } from "./Panel"
import { PresetBar, type PresetItem } from "./Presets"
import { Segmented, Tabs, Toggle } from "./Segmented"
import { SelectRow } from "./Select"
import { SliderRow } from "./Slider"
import { TextArea } from "./Text"
import {
  DEFAULT_THEME, FONTS, PRESETS, derivePalette, exportCssVars, exportJson, exportTailwind, parseTheme, patchTheme, sameTheme,
  type KnopTheme,
} from "./theme"

interface UserTheme {
  id: string
  name: string
  theme: KnopTheme
}

const BASE_ID = "__base"
const uid = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const sig = (t?: KnopTheme) => (t ? JSON.stringify(t) : "")

export interface ThemeLibraryOptions {
  /** localStorage key for saved themes and the working draft */
  storageKey?: string
  /** The project's own theme (e.g. imported from theme.json). Shown first, locked, and used as the start.
   *  When the file changes (git pull, save-to-file), the draft resets to it. */
  base?: KnopTheme
  baseName?: string
  /** Hide the built-in presets from the list */
  hideBuiltIns?: boolean
}

export function useThemeLibrary({ storageKey = "knop:studio:v1", base, baseName = "Project theme", hideBuiltIns }: ThemeLibraryOptions = {}) {
  const baseSig = sig(base)
  const initial = useMemo(() => {
    try {
      const s = JSON.parse(localStorage.getItem(storageKey) ?? "null")
      if (!s || !Array.isArray(s.user)) return null
      // the project file changed since the draft was made → start from the file
      if (base && s.baseSig !== baseSig) return { ...s, activeId: BASE_ID, draft: base }
      return { ...s, draft: parseTheme(s.draft)?.theme ?? base ?? DEFAULT_THEME }
    } catch {
      return null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [user, setUser] = useState<UserTheme[]>(initial?.user ?? [])
  const [activeId, setActiveId] = useState<string>(initial?.activeId ?? (base ? BASE_ID : PRESETS[0].id))
  const [theme, setTheme] = useState<KnopTheme>(initial?.draft ?? base ?? PRESETS[0].theme)
  const [extra, setExtra] = useState<Record<string, unknown>>(initial?.extra ?? {})

  // project file updated while open (HMR after save-to-file) → follow it
  const lastBase = useRef(baseSig)
  useEffect(() => {
    if (!base || lastBase.current === baseSig) return
    lastBase.current = baseSig
    setActiveId(BASE_ID)
    setTheme(base)
  }, [baseSig]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ user, activeId, draft: theme, extra, baseSig }))
    } catch {
      /* storage unavailable — keep working in memory */
    }
  }, [user, activeId, theme, extra, baseSig, storageKey])

  const all = [
    ...(base ? [{ id: BASE_ID, name: baseName, theme: base, locked: true }] : []),
    ...(hideBuiltIns ? [] : PRESETS.map((p) => ({ id: p.id, name: p.label, theme: p.theme, locked: true }))),
    ...user.map((u) => ({ ...u, locked: false })),
  ]
  const source = all.find((t) => t.id === activeId)
  const modified = source ? !sameTheme(source.theme, theme) : true
  const uniq = (b: string) => {
    let n = b
    for (let k = 2; all.some((t) => t.name === n); k++) n = `${b} ${k}`
    return n
  }

  return {
    theme,
    setTheme,
    patch: (p: Partial<KnopTheme>) => setTheme((t) => patchTheme(t, p)),
    /** free-form per-app settings stored with the library (e.g. a preview backdrop) */
    extra,
    setExtra: (k: string, v: unknown) => setExtra((e) => ({ ...e, [k]: v })),
    items: all.map<PresetItem>((t) => ({ id: t.id, name: t.name, locked: t.locked, swatch: derivePalette(t.theme).panelSolid })),
    activeId,
    activeName: source?.name ?? "Unsaved",
    activeLocked: !!source?.locked,
    isBase: activeId === BASE_ID,
    hasBase: !!base,
    modified,
    /** current theme differs from the project file */
    differsFromBase: base ? !sameTheme(base, theme) : false,
    select: (id: string) => {
      const t = all.find((x) => x.id === id)
      if (!t) return
      setActiveId(id)
      setTheme({ ...t.theme })
    },
    save: (id: string) => setUser((u) => u.map((x) => (x.id === id ? { ...x, theme } : x))),
    saveAs: (name: string) => {
      const id = uid()
      setUser((u) => [...u, { id, name: uniq(name), theme }])
      setActiveId(id)
    },
    duplicate: (id: string) => {
      const t = all.find((x) => x.id === id)
      if (!t) return
      const nid = uid()
      const th = id === activeId ? theme : t.theme // duplicating the active one keeps unsaved edits
      setUser((u) => [...u, { id: nid, name: uniq(`${t.name} copy`), theme: th }])
      setActiveId(nid)
      setTheme({ ...th })
    },
    rename: (id: string, name: string) => setUser((u) => u.map((x) => (x.id === id ? { ...x, name } : x))),
    remove: (id: string) => {
      setUser((u) => u.filter((x) => x.id !== id))
      if (id === activeId) {
        const first = all[0]
        setActiveId(first.id)
        setTheme(first.theme)
      }
    },
    revert: () => source && setTheme({ ...source.theme }),
    importTheme: (json: string): string | null => {
      const r = parseTheme(json)
      if (!r) return "Not valid theme JSON"
      const id = uid()
      setUser((u) => [...u, { id, name: uniq(r.name && r.name !== "knop-theme" ? r.name : "Imported"), theme: r.theme }])
      setActiveId(id)
      setTheme(r.theme)
      return null
    },
  }
}
export type ThemeLibrary = ReturnType<typeof useThemeLibrary>

/* portal to the theme scope: a fixed element inside a blurred panel would be trapped by backdrop-filter */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { scopeEl } = useKnopTheme()
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [onClose])
  if (typeof document === "undefined") return null
  return createPortal(
    <div className="kn-modal" onPointerDown={(e) => e.target === e.currentTarget && onClose()} role="presentation">
      <div role="dialog" aria-modal="true" aria-label={title} className="kn-modal-box">
        <Panel title={title} onClose={onClose}>
          {children}
        </Panel>
      </div>
    </div>,
    scopeEl ?? document.body,
  )
}

function ExportDialog({ lib, onClose }: { lib: ThemeLibrary; onClose: () => void }) {
  const [fmt, setFmt] = useState("json")
  const [copied, setCopied] = useState(false)
  const code = fmt === "css" ? exportCssVars(lib.theme) : fmt === "json" ? exportJson(lib.theme, lib.activeName) : exportTailwind(lib.theme)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      setCopied(false)
    }
  }
  const download = () => {
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([code], { type: "text/plain" }))
    a.download = `${lib.activeName.toLowerCase().replace(/\W+/g, "-")}.${fmt === "json" ? "json" : fmt === "css" ? "css" : "js"}`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <Modal title={`Export · ${lib.activeName}`} onClose={onClose}>
      <Tabs value={fmt} onChange={setFmt} options={[{ value: "json", label: "JSON" }, { value: "css", label: "CSS variables" }, { value: "tw", label: "Tailwind" }]} />
      <pre className="kn-code kn-scroll">{code}</pre>
      <div className="kn-btnrow">
        <KnButton variant="accent" style={{ flex: 1 }} onClick={copy}>
          {copied ? "Copied ✓" : "Copy"}
        </KnButton>
        <KnButton onClick={download}>Download</KnButton>
      </div>
    </Modal>
  )
}

function ImportDialog({ lib, onClose }: { lib: ThemeLibrary; onClose: () => void }) {
  const [text, setText] = useState("")
  const [err, setErr] = useState("")
  const file = useRef<HTMLInputElement>(null)
  const go = (t: string) => {
    const e = lib.importTheme(t)
    if (e) setErr(e)
    else onClose()
  }
  return (
    <Modal title="Import theme" onClose={onClose}>
      <Caption>Paste JSON exported from a Knop studio. Missing keys get defaults.</Caption>
      <TextArea value={text} onChange={(v) => (setText(v), setErr(""))} rows={8} maxRows={14} placeholder='{ "name": "My theme", "hue": 220, … }' aria-label="Theme JSON" />
      {err && <Caption>⚠ {err}</Caption>}
      <div className="kn-btnrow">
        <KnButton variant="accent" style={{ flex: 1 }} disabled={!text.trim()} onClick={() => go(text)}>
          Import
        </KnButton>
        <KnButton onClick={() => file.current?.click()}>From file…</KnButton>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => e.target.files?.[0] && go(await e.target.files[0].text())} />
      </div>
    </Modal>
  )
}

export interface ThemeStudioProps {
  lib: ThemeLibrary
  /** Write the current theme into the project's theme file. Shows a "Save to <fileLabel>" button. */
  onSaveFile?: (json: string, theme: KnopTheme) => Promise<void> | void
  fileLabel?: string
  /** Extra folders / rows at the end (e.g. a preview backdrop switch) */
  children?: ReactNode
}

/** The configurator body — built with the kit's own controls. Put it in a Panel or use ThemeStudioPanel. */
export function ThemeStudio({ lib, onSaveFile, fileLabel = "theme file", children }: ThemeStudioProps) {
  const { theme, patch } = lib
  const [dialog, setDialog] = useState<"export" | "import" | null>(null)
  const [fileState, setFileState] = useState<"" | "saving" | "saved" | "error">("")
  const px = (v: number) => `${Math.round(v)}px`
  const pct = (v: number) => `${Math.round(v)}%`
  const saveFile = async () => {
    if (!onSaveFile) return
    setFileState("saving")
    try {
      await onSaveFile(exportJson(theme, lib.activeName), theme)
      setFileState("saved")
      setTimeout(() => setFileState(""), 1800)
    } catch {
      setFileState("error")
    }
  }
  return (
    <>
      <PresetBar items={lib.items} activeId={lib.activeId} modified={lib.modified} onSelect={lib.select} onSave={lib.save} onSaveAs={lib.saveAs} onDuplicate={lib.duplicate} onRename={lib.rename} onDelete={lib.remove} />
      {lib.modified && (
        <div className="kn-modbar">
          <span>{lib.activeLocked ? (lib.isBase ? "Edited — save to the file or as your own" : "Built-in edited — save as your own") : "Unsaved changes"}</span>
          <button type="button" className="kn-link" onClick={lib.revert}>
            Revert
          </button>
        </div>
      )}
      {onSaveFile && (
        <KnButton variant={lib.differsFromBase ? "accent" : "ghost"} disabled={(!lib.differsFromBase && lib.hasBase) || fileState === "saving"} onClick={saveFile}>
          {fileState === "saving" ? "Saving…" : fileState === "saved" ? "Saved ✓" : fileState === "error" ? "Couldn't save — retry" : `Save to ${fileLabel}`}
        </KnButton>
      )}

      <Folder title="Theme">
        <Row label="Mode">
          <Segmented value={theme.mode} onChange={(mode) => patch({ mode })} options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }, { value: "auto", label: "Auto", title: "Dark on dark backgrounds, light on light ones (needs a ground colour)" }]} />
        </Row>
        <Row label="Accent" hint={theme.accentAuto ? "Follows panel hue & saturation" : "Custom"}>
          <span className="kn-inline-tools">
            {!theme.accentAuto && (
              <button type="button" onClick={() => patch({ accentAuto: true })} className="kn-link">
                auto
              </button>
            )}
            <ColorPicker value={theme.accent} onChange={(accent) => patch({ accent })} swatches={["#ffffff", "#c4c4c4", "#8c6ecf", "#cf6e6e", "#ff5a1f", "#efb94a", "#46b9a9", "#5a9bff"]} />
          </span>
        </Row>
      </Folder>

      <Folder title="Panel">
        <SliderRow label="Hue" value={theme.hue} max={360} onChange={(hue) => patch({ hue })} fill={`hsl(${theme.hue} 70% 55% / .55)`} format={(v) => `${Math.round(v)}°`} />
        <SliderRow label="Saturation" value={theme.sat} onChange={(sat) => patch({ sat })} format={pct} />
        <SliderRow label="Lightness" value={theme.light} onChange={(light) => patch({ light })} format={pct} />
        <SliderRow label="Opacity" value={theme.alpha * 100} onChange={(v) => patch({ alpha: v / 100 })} format={pct} />
        <SliderRow label="Blur" value={theme.blur} max={60} onChange={(blur) => patch({ blur })} format={px} />
        <SliderRow label="Rounding" value={theme.radius} max={32} onChange={(radius) => patch({ radius })} format={px} />
        <SliderRow label="Stroke" value={theme.stroke} onChange={(stroke) => patch({ stroke })} format={pct} />
        <SliderRow label="Sheen" value={theme.sheen} onChange={(sheen) => patch({ sheen })} format={pct} hint="Soft highlight at the top of the glass" />
        <SliderRow label="Follow background" value={theme.groundTint} onChange={(groundTint) => patch({ groundTint })} format={pct} hint="Panel takes the hue and saturation of the background behind it" />
      </Folder>

      <Folder title="Controls">
        <SliderRow label="Contrast" value={theme.ctlContrast} onChange={(ctlContrast) => patch({ ctlContrast })} format={pct} hint="How much controls stand out from the panel" />
        <SliderRow label="Radius" value={theme.ctlRadius} max={20} onChange={(ctlRadius) => patch({ ctlRadius })} format={px} />
        <SliderRow label="Stroke" value={theme.ctlStroke} onChange={(ctlStroke) => patch({ ctlStroke })} format={pct} />
        <SliderRow label="Padding" value={theme.pad} min={6} max={28} onChange={(pad) => patch({ pad })} format={px} />
        <SliderRow label="Gap" value={theme.gap} min={2} max={20} onChange={(gap) => patch({ gap })} format={px} />
      </Folder>

      <Folder title="Sliders" defaultOpen={false}>
        <SliderRow label="Height" value={theme.sliderHeight} min={22} max={44} onChange={(sliderHeight) => patch({ sliderHeight })} format={px} />
        <Row label="Labels" hint="Outside the control, inside the track, or a strict grid">
          <Segmented value={theme.labelMode} onChange={(labelMode) => patch({ labelMode })} options={[{ value: "outside", label: "Out" }, { value: "inside", label: "In" }, { value: "split", label: "Split" }]} />
        </Row>
        {theme.labelMode === "inside" && (
          <Row label="Centre text">
            <Toggle value={theme.insideCenter} onChange={(insideCenter) => patch({ insideCenter })} label="Centre inside labels" />
          </Row>
        )}
        {theme.labelMode !== "outside" && (
          <Row label="Value on active" hint="Show the number only while hovering or dragging">
            <Toggle value={theme.peekValue} onChange={(peekValue) => patch({ peekValue })} label="Value only while active" />
          </Row>
        )}
        <Row label="Thumb">
          <Segmented value={theme.thumbShape} onChange={(thumbShape) => patch({ thumbShape })} options={[{ value: "pill", label: "Pill" }, { value: "dot", label: "Dot" }]} />
        </Row>
        <SliderRow label="Thumb width" value={theme.thumbWidth} min={2} max={16} onChange={(thumbWidth) => patch({ thumbWidth })} format={px} />
        <Row label="Thumb on hover">
          <Toggle value={theme.thumbAutoHide} onChange={(thumbAutoHide) => patch({ thumbAutoHide })} label="Thumb on hover only" />
        </Row>
        <Row label="Value bubble">
          <Toggle value={theme.hoverValue} onChange={(hoverValue) => patch({ hoverValue })} label="Value bubble on hover" />
        </Row>
        <Row label="Ticks on active">
          <Toggle value={theme.showTicks} onChange={(showTicks) => patch({ showTicks })} label="Ticks on active" />
        </Row>
      </Folder>

      <Folder title="Font" defaultOpen={false}>
        <Row label="Family">
          <SelectRow full value={theme.font} onChange={(font) => patch({ font })} options={Object.entries(FONTS).map(([value, f]) => ({ value, label: f.label }))} />
        </Row>
        <Row label="Size">
          <ScrubField label="Aa" value={theme.fontSize} min={10} max={18} step={1} unit="px" onChange={(fontSize) => patch({ fontSize })} />
        </Row>
      </Folder>

      {children}

      <div className="kn-btnrow">
        <KnButton style={{ flex: 1 }} onClick={() => setDialog("import")}>
          Import
        </KnButton>
        <KnButton variant="primary" style={{ flex: 1 }} onClick={() => setDialog("export")}>
          Export
        </KnButton>
      </div>
      {dialog === "export" && <ExportDialog lib={lib} onClose={() => setDialog(null)} />}
      {dialog === "import" && <ImportDialog lib={lib} onClose={() => setDialog(null)} />}
    </>
  )
}

/** Drop-in dev panel: a floating, draggable, collapsible theme studio over your app.
 *  It themes itself with the theme being edited, so you see changes on the panel too.
 *  Toggle with Alt+K (or pass `hotkey`). */
export function ThemeStudioPanel({
  lib,
  onSaveFile,
  fileLabel,
  position = "top-left",
  defaultOpen = false,
  hotkey = "k",
  offset = 16,
  ground,
  children,
}: ThemeStudioProps & { position?: "top-right" | "top-left" | "bottom-right" | "bottom-left"; defaultOpen?: boolean; hotkey?: string | null; offset?: number; ground?: string }) {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    if (!hotkey) return
    const on = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === hotkey && !(e.target as HTMLElement)?.closest?.("input,textarea")) {
        e.preventDefault()
        setShown((s) => !s)
      }
    }
    window.addEventListener("keydown", on)
    return () => window.removeEventListener("keydown", on)
  }, [hotkey])
  if (!shown) return null
  return (
    <KnopScope theme={lib.theme} ground={ground} className="kn-studio-host">
      <FloatingPanel title="Theme studio" position={position} defaultOpen={defaultOpen} width={300} offset={offset}>
        <ThemeStudio lib={lib} onSaveFile={onSaveFile} fileLabel={fileLabel}>
          {children}
        </ThemeStudio>
      </FloatingPanel>
    </KnopScope>
  )
}
