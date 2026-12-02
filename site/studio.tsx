/* Theme studio: pick a theme (built-in or yours), edit it live, save / save as / duplicate / rename / delete,
   import & export. Everything persists in localStorage. */
import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  Panel, Row, Folder, Segmented, SliderRow, ScrubField, SelectRow, ColorPicker, KnButton, Tabs, Toggle, PresetBar, TextArea, Caption,
  useKnopTheme, FONTS, PRESETS, DEFAULT_THEME, exportCssVars, exportJson, exportTailwind, parseTheme, patchTheme, sameTheme, derivePalette,
  type KnopTheme, type PresetItem,
} from "../src/kn"

export type Backdrop = "dots" | "bloom" | "poster"
interface UserTheme {
  id: string
  name: string
  theme: KnopTheme
}
interface Stored {
  user: UserTheme[]
  activeId: string
  draft: KnopTheme
  backdrop: Backdrop
}

const KEY = "knop:studio:v1"
const load = (): Stored | null => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null")
    if (!s || !Array.isArray(s.user)) return null
    return { ...s, draft: parseTheme(s.draft)?.theme ?? DEFAULT_THEME }
  } catch {
    return null
  }
}
const uid = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function useThemeLibrary() {
  const initial = useMemo(load, [])
  const [user, setUser] = useState<UserTheme[]>(initial?.user ?? [])
  const [activeId, setActiveId] = useState(initial?.activeId ?? "graphite")
  const [theme, setTheme] = useState<KnopTheme>(initial?.draft ?? PRESETS[0].theme)
  const [backdrop, setBackdrop] = useState<Backdrop>(initial?.backdrop ?? "dots")

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ user, activeId, draft: theme, backdrop }))
    } catch {
      /* storage unavailable — keep working in memory */
    }
  }, [user, activeId, theme, backdrop])

  const all = [...PRESETS.map((p) => ({ id: p.id, name: p.label, theme: p.theme, locked: true })), ...user.map((u) => ({ ...u, locked: false }))]
  const source = all.find((t) => t.id === activeId)
  const modified = source ? !sameTheme(source.theme, theme) : true
  const uniq = (base: string) => {
    let n = base
    for (let k = 2; all.some((t) => t.name === n); k++) n = `${base} ${k}`
    return n
  }

  return {
    theme,
    patch: (p: Partial<KnopTheme>) => setTheme((t) => patchTheme(t, p)),
    backdrop,
    setBackdrop,
    items: all.map<PresetItem>((t) => ({ id: t.id, name: t.name, locked: t.locked, swatch: derivePalette(t.theme).panelSolid })),
    activeId,
    activeName: source?.name ?? "Unsaved",
    modified,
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
      // duplicating the active theme keeps your unsaved edits
      const th = id === activeId ? theme : t.theme
      setUser((u) => [...u, { id: nid, name: uniq(`${t.name} copy`), theme: th }])
      setActiveId(nid)
      setTheme({ ...th })
    },
    rename: (id: string, name: string) => setUser((u) => u.map((x) => (x.id === id ? { ...x, name } : x))),
    remove: (id: string) => {
      setUser((u) => u.filter((x) => x.id !== id))
      if (id === activeId) {
        setActiveId(PRESETS[0].id)
        setTheme(PRESETS[0].theme)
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
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { scopeEl } = useKnopTheme()
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [onClose])
  return createPortal(
    <div className="st-modal" onPointerDown={(e) => e.target === e.currentTarget && onClose()} role="presentation">
      <div role="dialog" aria-modal="true" aria-label={title} style={{ width: "min(580px, 94vw)" }}>
        <Panel title={title} onClose={onClose}>
          {children}
        </Panel>
      </div>
    </div>,
    scopeEl ?? document.body,
  )
}

function ExportDialog({ lib, onClose }: { lib: ThemeLibrary; onClose: () => void }) {
  const [fmt, setFmt] = useState("css")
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
    const ext = fmt === "json" ? "json" : fmt === "css" ? "css" : "js"
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([code], { type: "text/plain" }))
    a.download = `${lib.activeName.toLowerCase().replace(/\W+/g, "-")}.${ext}`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <Modal title={`Export · ${lib.activeName}`} onClose={onClose}>
      <Tabs value={fmt} onChange={setFmt} options={[{ value: "css", label: "CSS variables" }, { value: "json", label: "JSON" }, { value: "tw", label: "Tailwind" }]} />
      <pre className="st-code kn-scroll">{code}</pre>
      <div className="st-btnrow">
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
      <Caption>Paste JSON exported from the studio (or from the old app's Export → JSON). Missing keys get defaults.</Caption>
      <TextArea value={text} onChange={(v) => (setText(v), setErr(""))} rows={8} maxRows={14} placeholder='{ "name": "My theme", "hue": 220, … }' aria-label="Theme JSON" />
      {err && <Caption>⚠ {err}</Caption>}
      <div className="st-btnrow">
        <KnButton variant="accent" style={{ flex: 1 }} disabled={!text.trim()} onClick={() => go(text)}>
          Import
        </KnButton>
        <KnButton onClick={() => file.current?.click()}>From file…</KnButton>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => e.target.files?.[0] && go(await e.target.files[0].text())} />
      </div>
    </Modal>
  )
}

/** The configurator itself — built with the kit's own controls. */
export function StudioBody({ lib }: { lib: ThemeLibrary }) {
  const { theme, patch } = lib
  const [dialog, setDialog] = useState<"export" | "import" | null>(null)
  const px = (v: number) => `${Math.round(v)}px`
  const pct = (v: number) => `${Math.round(v)}%`
  return (
    <>
      <PresetBar
        items={lib.items}
        activeId={lib.activeId}
        modified={lib.modified}
        onSelect={lib.select}
        onSave={lib.save}
        onSaveAs={lib.saveAs}
        onDuplicate={lib.duplicate}
        onRename={lib.rename}
        onDelete={lib.remove}
      />
      {lib.modified && (
        <div className="st-modbar">
          <span>{lib.items.find((i) => i.id === lib.activeId)?.locked ? "Built-in edited — save as your own" : "Unsaved changes"}</span>
          <button type="button" className="st-link" onClick={lib.revert}>
            Revert
          </button>
        </div>
      )}

      <Folder title="Theme">
        <Row label="Mode">
          <Segmented value={theme.mode} onChange={(mode) => patch({ mode })} options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }]} />
        </Row>
        <Row label="Accent" hint={theme.accentAuto ? "Follows panel hue & saturation" : "Custom"}>
          <span className="st-inline">
            {!theme.accentAuto && (
              <button type="button" onClick={() => patch({ accentAuto: true })} className="st-link">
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
      </Folder>

      <Folder title="Controls">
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

      <Folder title="Canvas" defaultOpen={false}>
        <Row label="Backdrop" hint="Preview background behind the panels">
          <Segmented<Backdrop> value={lib.backdrop} onChange={lib.setBackdrop} options={[{ value: "dots", label: "Dots" }, { value: "bloom", label: "Bloom" }, { value: "poster", label: "Poster" }]} />
        </Row>
      </Folder>

      <div className="st-btnrow">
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
