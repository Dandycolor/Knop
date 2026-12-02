/* Component catalog: every entry = live demo + usage snippet + props. */
import { useState, type ReactNode } from "react"
import {
  Row, Folder, ListRow, MetaRow, Divider, Caption, SectionLabel,
  Segmented, Tabs, Toggle, Checkbox, RadioList, Chips,
  SliderRow, SliderTrack, RangeSlider, HUE_TRACK,
  ScrubField, Stepper, Dial, SelectRow, Menu, ColorPicker, ColorFields, AnchorGrid, Pad,
  KnButton, IconButton, ButtonGroup, Kbd, Badge, Progress, Spinner,
  TextField, TextArea, SearchField, EditableText, ImagePicker, TransitionEditor, transitionToCss,
  PresetBar, useControls, ControlsBody, controlsToJson, KnIcons,
  type TransitionValue, type PresetItem,
} from "../src/kn"

export interface Entry {
  id: string
  group: string
  name: string
  desc: string
  isNew?: boolean
  Demo: () => ReactNode
  code: string
  props?: [string, string, string][]
  wide?: boolean
}

const sun = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
    <circle cx="7" cy="7" r="2.6" />
    <path d="M7 1v1.6M7 11.4V13M1 7h1.6M11.4 7H13M2.8 2.8l1.1 1.1M10.1 10.1l1.1 1.1M11.2 2.8l-1.1 1.1M3.9 10.1l-1.1 1.1" />
  </svg>
)
const moon = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 8.2A5.2 5.2 0 0 1 6 2a5.2 5.2 0 1 0 6 6z" />
  </svg>
)
const alignIcon = (d: "l" | "c" | "r") => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
    {d === "l" && <path d="M1.5 2.5h10M1.5 6.5h6M1.5 10.5h8" />}
    {d === "c" && <path d="M1.5 2.5h10M3.5 6.5h6M2.5 10.5h8" />}
    {d === "r" && <path d="M1.5 2.5h10M5.5 6.5h6M3.5 10.5h8" />}
  </svg>
)
// generated thumbnails so the image demo works offline
const thumb = (a: string, b: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect width="60" height="60" fill="${a}"/>${shape.replace(/C/g, b)}</svg>`)}`
const THUMBS = [
  thumb("#191714", "#d94f2b", '<circle cx="38" cy="24" r="14" fill="C"/>'),
  thumb("#e9e4da", "#3a6bff", '<rect x="10" y="30" width="40" height="8" fill="C"/>'),
  thumb("#2a1b46", "#efb94a", '<path d="M10 50 30 12 50 50z" fill="C"/>'),
]

/* ---------------- demos ---------------- */

function SliderDemo() {
  const [a, setA] = useState(64)
  const [b, setB] = useState(30)
  const [op, setOp] = useState(85)
  const [hue, setHue] = useState(0.42)
  return (
    <>
      <SliderRow label="Size" value={a} onChange={setA} />
      <SliderRow label="Accent fill" value={b} onChange={setB} fill="var(--kn-accent)" />
      <SliderRow label="Opacity" value={op} onChange={setOp} format={(v) => `${Math.round(v)}%`} />
      <Row label="Hue">
        <SliderTrack value={hue} onChange={setHue} track={HUE_TRACK} aria-label="Hue" bubble={`${Math.round(hue * 360)}°`} />
      </Row>
      <Caption>Arrows nudge, Shift ×5. Label mode, thumb and bubble come from the theme.</Caption>
    </>
  )
}
function RangeDemo() {
  const [r, setR] = useState<[number, number]>([20, 72])
  return (
    <>
      <RangeSlider value={r} onChange={setR} aria-label="Price" format={(v) => `$${v}`} />
      <Caption>Drag either end; the nearest thumb is picked on press.</Caption>
    </>
  )
}
function ScrubDemo() {
  const [v, setV] = useState({ x: 1.25, y: 1.25, z: 1.25 })
  const [uniform, setUniform] = useState<"off" | "on">("on")
  const set = (k: "x" | "y" | "z") => (n: number) => setV((p) => (uniform === "on" ? { x: n, y: n, z: n } : { ...p, [k]: n }))
  return (
    <>
      <ScrubField label="X" value={v.x} min={0} max={4} onChange={set("x")} />
      <ScrubField label="Y" value={v.y} min={0} max={4} onChange={set("y")} />
      <ScrubField label="Z" value={v.z} min={0} max={4} onChange={set("z")} />
      <Row label="Uniform">
        <Segmented value={uniform} onChange={setUniform} options={[{ value: "off", label: "Off" }, { value: "on", label: "On" }]} />
      </Row>
      <Caption>Drag the letter to scrub (Shift = fine), click the number to type, ↑↓ while typing.</Caption>
    </>
  )
}
function StepperDemo() {
  const [n, setN] = useState(4)
  const [g, setG] = useState(1.5)
  return (
    <>
      <Row label="Columns">
        <Stepper value={n} min={1} max={12} onChange={setN} aria-label="Columns" />
      </Row>
      <Row label="Gamma">
        <Stepper value={g} min={0.1} max={4} step={0.1} onChange={setG} aria-label="Gamma" />
      </Row>
      <Caption>Hold a button to repeat faster.</Caption>
    </>
  )
}
function DialDemo() {
  const [a, setA] = useState(0.6)
  const [b, setB] = useState(0.25)
  const [c, setC] = useState(0.85)
  return (
    <>
      <div className="st-around">
        <Dial value={a} onChange={setA} label={`${Math.round(a * 100)}%`} />
        <Dial value={b} onChange={setB} label={`${Math.round(b * 100)}%`} />
        <Dial value={c} onChange={setC} size={56} label={`${Math.round(c * 100)}%`} />
      </div>
      <Caption>270° arc, vertical drag (Shift = fine), arrow keys.</Caption>
    </>
  )
}
function SegmentDemo() {
  const [q, setQ] = useState("flat")
  const [tex, setTex] = useState("yes")
  const [al, setAl] = useState("l")
  return (
    <>
      <Row label="Quality">
        <Segmented full value={q} onChange={setQ} options={[{ value: "flat", label: "Flat" }, { value: "med", label: "Medium" }, { value: "high", label: "High" }]} />
      </Row>
      <Row label="Texture">
        <Segmented accent value={tex} onChange={setTex} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
      </Row>
      <Row label="Align">
        <Segmented value={al} onChange={setAl} options={(["l", "c", "r"] as const).map((v) => ({ value: v, icon: alignIcon(v), title: { l: "Left", c: "Centre", r: "Right" }[v] }))} />
      </Row>
      <Caption>Sliding highlight; ← → move the selection.</Caption>
    </>
  )
}
function TabsDemo() {
  const [t, setT] = useState("hex")
  return (
    <>
      <Tabs value={t} onChange={setT} options={[{ value: "hex", label: "Hex" }, { value: "oklch", label: "OKLCH" }, { value: "p3", label: "Display P3" }]} />
      <Caption>Selected: {t}</Caption>
    </>
  )
}
function ToggleDemo() {
  const [on, setOn] = useState(true)
  const [a, setA] = useState(true)
  const [b, setB] = useState(false)
  const [r, setR] = useState("fit")
  return (
    <>
      <Row label="Switch">
        <Toggle value={on} onChange={setOn} label="Switch" />
      </Row>
      <Checkbox checked={a} onChange={setA} label="Snap to grid" />
      <Checkbox checked={b} onChange={setB} label="Show rulers" />
      <Checkbox checked={false} mixed onChange={() => {}} label="Some layers (mixed)" />
      <Divider />
      <RadioList value={r} onChange={setR} aria-label="Scale" options={[{ value: "fit", label: "Fit", desc: "Whole image visible" }, { value: "fill", label: "Fill", desc: "Cover, crop the rest" }, { value: "tile", label: "Tile" }]} />
    </>
  )
}
function ChipsDemo() {
  const [one, setOne] = useState("3pt")
  const [many, setMany] = useState<string[]>(["grain", "dust"])
  return (
    <>
      <SectionLabel>Single</SectionLabel>
      <Chips value={one} onChange={(v) => setOne(v as string)} options={["3pt", "2 panels", "Top strip", "Ring", "Rim", "Soft box"].map((v) => ({ value: v, label: v }))} />
      <SectionLabel>Multiple</SectionLabel>
      <Chips multiple value={many} onChange={(v) => setMany(v as string[])} options={["grain", "dust", "scratches", "halftone"].map((v) => ({ value: v, label: v }))} />
    </>
  )
}
function SelectDemo() {
  const [blend, setBlend] = useState("normal")
  const [w, setW] = useState("bold")
  const [last, setLast] = useState("")
  return (
    <>
      <Row label="Blend mode">
        <SelectRow value={blend} onChange={setBlend} options={["normal", "multiply", "screen", "overlay", "soft-light", "difference"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))} />
      </Row>
      <Row label="Weight">
        <SelectRow full value={w} onChange={setW} options={[{ value: "light", label: "Light", hint: "300" }, { value: "regular", label: "Regular", hint: "400" }, { value: "medium", label: "Medium", hint: "500" }, { value: "bold", label: "Bold", hint: "700" }]} />
      </Row>
      <Row label="Menu">
        <Menu
          trigger={(p) => (
            <KnButton size="sm" {...p}>
              Actions…
            </KnButton>
          )}
          items={[{ label: "Duplicate", icon: KnIcons.copy, onSelect: () => setLast("Duplicate") }, { label: "Rename", icon: KnIcons.pen, onSelect: () => setLast("Rename") }, "-", { label: "Delete", icon: KnIcons.trash, danger: true, onSelect: () => setLast("Delete") }]}
        />
      </Row>
      <Caption>{last ? `Menu: ${last}` : "Arrows, Home/End, type-ahead, Enter, Esc. Flips up near the bottom."}</Caption>
    </>
  )
}
function ColorDemo() {
  const [c1, setC1] = useState("#ff5a1f")
  const [c2, setC2] = useState("#5a9bff")
  return (
    <>
      <Row label="Popover">
        <ColorPicker value={c1} onChange={setC1} swatches={["#ff5a1f", "#efb94a", "#df76a7", "#3423f5", "#46b9a9", "#295329", "#ffffff", "#000000"]} />
      </Row>
      <Row label="Secondary">
        <ColorPicker value={c2} onChange={setC2} />
      </Row>
      <Divider />
      <ColorFields value={c1} onChange={setC1} />
      <Caption>Click HEX to switch to RGB / HSL — every format is editable.</Caption>
    </>
  )
}
function SpatialDemo() {
  const [anchor, setAnchor] = useState(4)
  const [p, setP] = useState({ x: 0.3, y: 0.4 })
  return (
    <>
      <Row label="Anchor">
        <AnchorGrid value={anchor} onChange={setAnchor} />
      </Row>
      <Row label="Pad">
        <Pad x={p.x} y={p.y} onChange={(x, y) => setP({ x, y })} />
      </Row>
      <MetaRow label="X / Y" value={`${p.x.toFixed(2)} / ${p.y.toFixed(2)}`} />
      <Caption>Arrows move, double-click the pad to centre.</Caption>
    </>
  )
}
function TextDemo() {
  const [t, setT] = useState("Knop")
  const [q, setQ] = useState("")
  const [name, setName] = useState("Panel L")
  const [p, setP] = useState("Bold typographic poster on off-white paper with subtle grain.")
  return (
    <>
      <Row label="Title">
        <TextField value={t} onChange={setT} aria-label="Title" />
      </Row>
      <Row label="Width">
        <TextField value="1024" onChange={() => {}} suffix="px" aria-label="Width" />
      </Row>
      <SearchField value={q} onChange={setQ} placeholder="Search layers" />
      <TextArea value={p} onChange={setP} aria-label="Prompt" />
      <Row label="Rename">
        <EditableText value={name} onChange={setName} />
      </Row>
      <Caption>Text area grows with content; double-click the name to rename.</Caption>
    </>
  )
}
function ImageDemo() {
  const [img, setImg] = useState<string | null>(THUMBS[0])
  return (
    <>
      <ImagePicker value={img} onChange={setImg} options={THUMBS} />
      <Caption>Pick, upload or drop an image (≤ 10 MB, stays in the browser).</Caption>
    </>
  )
}
function TransitionDemo() {
  const [t, setT] = useState<TransitionValue>({ type: "spring", visualDuration: 0.4, bounce: 0.25 })
  const css = transitionToCss(t)
  return (
    <>
      <TransitionEditor value={t} onChange={setT} />
      <Divider />
      <MetaRow label="CSS duration" value={css.duration} />
      <Caption>Springs export as a CSS linear() easing — usable without any animation library.</Caption>
    </>
  )
}
function ButtonsDemo() {
  const [dark, setDark] = useState(true)
  return (
    <>
      <KnButton variant="primary" style={{ width: "100%" }}>
        Apply to new image
      </KnButton>
      <div className="st-btnrow">
        <KnButton style={{ flex: 1 }}>Ghost</KnButton>
        <KnButton variant="accent" style={{ flex: 1 }}>
          Accent
        </KnButton>
        <KnButton variant="danger" style={{ flex: 1 }}>
          Danger
        </KnButton>
      </div>
      <div className="st-btnrow">
        <KnButton variant="outline" size="sm">
          Outline
        </KnButton>
        <KnButton size="sm" disabled>
          Disabled
        </KnButton>
        <KnButton size="sm">
          <Spinner size={12} /> Loading
        </KnButton>
      </div>
      <div className="st-btnrow is-center">
        <IconButton label="Light" active={!dark} onClick={() => setDark(false)}>
          {sun}
        </IconButton>
        <IconButton label="Dark" active={dark} onClick={() => setDark(true)}>
          {moon}
        </IconButton>
        <IconButton label="Add" square>
          {KnIcons.plus}
        </IconButton>
        <span className="kn-faint">Icon buttons</span>
      </div>
    </>
  )
}
function ActionsDemo() {
  const [log, setLog] = useState("—")
  return (
    <>
      <ButtonGroup actions={[{ label: "Replay", icon: KnIcons.play, onClick: () => setLog("Replay") }, { label: "Randomize", onClick: () => setLog("Randomize") }]} />
      <ButtonGroup actions={[{ label: "Copy values", icon: KnIcons.copy, onClick: () => setLog("Copy values") }, { label: "Reset", variant: "danger", onClick: () => setLog("Reset") }]} />
      <MetaRow label="Last action" value={log} />
    </>
  )
}
function StatusDemo() {
  return (
    <>
      <Row label="Badges">
        <span className="st-inline">
          <Badge>Draft</Badge>
          <Badge tone="accent">New</Badge>
          <Badge tone="ok">Saved</Badge>
          <Badge tone="danger">Error</Badge>
        </span>
      </Row>
      <Row label="Shortcut">
        <Kbd keys={["⌘", "K"]} />
      </Row>
      <Row label="Hold + scroll">
        <span className="st-inline">
          <Kbd keys="R" /> <span className="kn-faint">radius</span>
        </span>
      </Row>
      <SectionLabel>Progress</SectionLabel>
      <Progress value={0.62} label="Upload" />
      <Progress label="Rendering" />
    </>
  )
}
function ListDemo() {
  const [clicked, setClicked] = useState("")
  const ic = (d: string) => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
  return (
    <>
      <ListRow label="Generate variations" onClick={() => setClicked("Generate variations")} icon={ic("M12 3H5.5a3.5 3.5 0 0 0 0 7H2m0 0 2.5-2.5M2 10l2.5 2.5")} />
      <ListRow label="Remove background" onClick={() => setClicked("Remove background")} icon={ic("M2 12 12 2M7 2.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9")} />
      <ListRow label="Upscale" onClick={() => setClicked("Upscale")} icon={ic("M8 3h3v3M11 3 7.5 6.5M6 11H3V8m0 3 3.5-3.5")} trailing={<Badge tone="accent">Pro</Badge>} />
      <div>
        <MetaRow label="Type" value="Raster" />
        <MetaRow label="Model" value="V3" />
        <MetaRow label="Size" value="1024 × 1024" />
      </div>
      <Caption>{clicked ? `Clicked: “${clicked}”` : "Action rows and key-value rows."}</Caption>
    </>
  )
}
function FolderDemo() {
  const [a, setA] = useState(50)
  const [b, setB] = useState(20)
  const [g, setG] = useState(30)
  return (
    <>
      <Folder title="Geometry" onReset={() => (setA(50), setB(20))}>
        <SliderRow label="Corner radius" value={a} onChange={setA} />
        <SliderRow label="Bevel" value={b} onChange={setB} />
      </Folder>
      <Folder title="Material" defaultOpen={false}>
        <SliderRow label="Gloss" value={g} onChange={setG} />
      </Folder>
      <Caption>Smooth height; hover the header for reset.</Caption>
    </>
  )
}
function PresetsDemo() {
  const [items, setItems] = useState<PresetItem[]>([
    { id: "a", name: "Default", locked: true },
    { id: "b", name: "Soft", swatch: "#8c6ecf" },
    { id: "c", name: "Contrast", swatch: "#cf6e6e" },
  ])
  const [active, setActive] = useState("b")
  const [mod, setMod] = useState(true)
  return (
    <>
      <PresetBar
        items={items}
        activeId={active}
        modified={mod}
        onSelect={(id) => (setActive(id), setMod(false))}
        onSave={() => setMod(false)}
        onSaveAs={(name) => {
          const id = String(Date.now())
          setItems((i) => [...i, { id, name }])
          setActive(id)
          setMod(false)
        }}
        onDuplicate={(id) => {
          const n = String(Date.now())
          setItems((i) => [...i, { ...i.find((x) => x.id === id)!, id: n, name: `${i.find((x) => x.id === id)!.name} copy`, locked: false }])
          setActive(n)
        }}
        onRename={(id, name) => setItems((i) => i.map((x) => (x.id === id ? { ...x, name } : x)))}
        onDelete={(id) => setItems((i) => i.filter((x) => x.id !== id))}
      />
      <KnButton size="sm" onClick={() => setMod(true)}>
        Make a change
      </KnButton>
      <Caption>The dot marks unsaved changes. Hover a row in the list for duplicate / rename / delete. The studio on the right uses this same bar.</Caption>
    </>
  )
}
function ControlsDemo() {
  const kit = useControls(
    {
      radius: [24, 0, 64],
      opacity: 0.8,
      visible: true,
      title: "Card",
      accent: "#a78bfa",
      layout: { type: "select", options: ["stack", "grid", "masonry", "carousel"] },
      align: { type: "select", options: ["center", "start", "end"] },
      shadow: { blur: [12, 0, 40], offset: [4, 0, 24], _collapsed: true },
      motion: { type: "transition", value: { type: "spring", visualDuration: 0.35, bounce: 0.2 } },
      replay: { type: "action", label: "Replay animation" },
    },
    { onAction: () => setTick((t) => t + 1) },
  )
  const [tick, setTick] = useState(0)
  const v = kit.values
  const css = transitionToCss(v.motion)
  return (
    <div className="st-controls-demo">
      <div className="st-controls-stage kn-canvas">
        {v.visible && (
          <div
            key={tick}
            className="st-card"
            style={{
              borderRadius: v.radius,
              opacity: v.opacity,
              background: v.accent,
              boxShadow: `0 ${v.shadow.offset}px ${v.shadow.blur}px rgba(0,0,0,.45)`,
              alignSelf: v.align,
              animation: `st-in ${css.duration} ${css.easing}`,
            }}
          >
            {v.title} · {v.layout}
          </div>
        )}
      </div>
      <div className="kn-stack">
        <ControlsBody kit={kit} />
        <div className="st-btnrow">
          <KnButton size="sm" onClick={kit.reset}>
            Reset
          </KnButton>
          <KnButton size="sm" onClick={() => navigator.clipboard?.writeText(controlsToJson(v))}>
            Copy values
          </KnButton>
        </div>
      </div>
    </div>
  )
}

/* ---------------- registry ---------------- */

export const ENTRIES: Entry[] = [
  {
    id: "controls",
    group: "Patterns",
    name: "useControls",
    isNew: true,
    wide: true,
    desc: "Describe values with a plain object and get a ready-made panel back — DialKit's main idea, on Knop controls. Keys become labels; nesting becomes folders.",
    Demo: ControlsDemo,
    code: `import { useControls, ControlsBody, Panel } from "knop/kn"

const kit = useControls({
  radius: [24, 0, 64],            // slider [default, min, max, step?]
  opacity: 0.8,                   // inferred slider
  visible: true,                  // toggle
  title: "Card",                  // text
  accent: "#a78bfa",              // colour
  layout: { type: "select", options: ["stack", "grid"] },
  shadow: { blur: [12, 0, 40], _collapsed: true },        // folder
  motion: { type: "transition", value: { type: "spring", visualDuration: 0.35, bounce: 0.2 } },
  replay: { type: "action" },     // → onAction("replay")
}, { onAction: (path) => … })

<div style={{ borderRadius: kit.values.radius }} />
<Panel title="Card"><ControlsBody kit={kit} /></Panel>`,
    props: [
      ["number / [d,min,max,step]", "slider", "Numbers ≤ 1 infer 0..1, bigger ones 0..2×"],
      ["boolean", "toggle", ""],
      ["'#hex' / string", "colour / text", ""],
      ['{ type: "select" }', "segmented ≤ 3 options, dropdown above", "segmented: true forces segments"],
      ['{ type: "pad" | "image" | "transition" | "action" }', "", "Same controls as on their own pages"],
      ["kit.set(path, v) · setValues · reset", "", "Update from code"],
    ],
  },
  {
    id: "presets",
    group: "Patterns",
    name: "PresetBar",
    isNew: true,
    desc: "Versions / presets switcher: pick, save over, save as new, duplicate, rename, delete. Stateless — you own the list and the storage.",
    Demo: PresetsDemo,
    code: `<PresetBar
  items={[{ id: "a", name: "Default", locked: true }, …]}
  activeId={active} modified={dirty}
  onSelect={…} onSave={…} onSaveAs={(name) => …}
  onDuplicate={…} onRename={(id, name) => …} onDelete={…}
/>`,
    props: [
      ["items", "PresetItem[]", "locked = built-in: no rename/save/delete"],
      ["modified", "boolean", "Shows the dot and enables Save"],
    ],
  },
  {
    id: "floating",
    group: "Patterns",
    name: "FloatingPanel",
    isNew: true,
    desc: "A panel that floats over the app: drag it by the header, collapse it to a round button, double-click the header to snap back. On narrow screens this site puts the theme studio into one.",
    Demo: () => (
      <>
        <Caption>Open the site on a narrow window (or phone) to see the studio as a floating panel in the corner.</Caption>
        <MetaRow label="Positions" value="top/bottom × left/right" />
        <MetaRow label="Collapse" value="minus button → round icon" />
        <MetaRow label="Reset position" value="double-click header" />
      </>
    ),
    code: `<KnopScope theme={theme}>
  <App />
  <FloatingPanel title="Card" position="bottom-right" defaultOpen={false}>
    <ControlsBody kit={kit} />
  </FloatingPanel>
</KnopScope>`,
    props: [
      ["position", "'top-right' | …", "Corner it docks to"],
      ["defaultOpen", "boolean", "Start collapsed with false"],
      ["Note", "", "Render it outside other blurred panels — backdrop-filter traps fixed children"],
    ],
  },
  {
    id: "studio",
    group: "Patterns",
    name: "ThemeStudio",
    isNew: true,
    desc: "The theme studio from this site as a component. Embed it in any app as a floating dev panel, tune the theme on the real interface and save it straight into the project's theme file.",
    Demo: () => (
      <>
        <Caption>The panel on the right of this site is ThemeStudio. In an app, ThemeStudioPanel floats over the UI; Alt+K hides / shows it.</Caption>
        <MetaRow label="Project file" value="base → first, locked" />
        <MetaRow label="Save to file" value="onSaveFile(json)" />
        <MetaRow label="Storage" value="localStorage, per key" />
      </>
    ),
    code: `import theme from "@/theme/polya.json"
import { KnopScope, ThemeStudioPanel, useThemeLibrary, parseTheme } from "knop/kn"

const base = parseTheme(theme)!.theme
const lib = useThemeLibrary({ base, baseName: "polya.json", storageKey: "polya:studio" })
const live = devMode ? lib.theme : base

<KnopScope theme={live}>…app panels…</KnopScope>
{devMode && (
  <ThemeStudioPanel lib={lib} fileLabel="polya.json"
    onSaveFile={(json) => fetch("/api/dev/theme", { method: "POST", body: json })} />
)}`,
    props: [
      ["useThemeLibrary({ base, baseName, storageKey, hideBuiltIns })", "", "Library state; resets the draft when the file changes"],
      ["onSaveFile(json, theme)", "async", "Shows “Save to …”; enabled when the theme differs from the file"],
      ["children", "ReactNode", "Extra folders at the end"],
    ],
  },
  {
    id: "slider",
    group: "Inputs",
    name: "Slider",
    desc: "Track with a pill or dot thumb. The fill wraps the thumb concentrically; label position, thumb shape, ticks and the value bubble are theme settings.",
    Demo: SliderDemo,
    code: `<SliderRow label="Opacity" value={op} onChange={setOp} format={(v) => \`\${v}%\`} />
<SliderRow label="Size" value={a} min={0} max={64} step={2} fill="var(--kn-accent)" />
<SliderTrack value={hue01} onChange={setHue} track={HUE_TRACK} />`,
    props: [
      ["value · min · max · step", "number", ""],
      ["format", "(v) => string", "Value text"],
      ["fill / track", "CSS background", "Custom fill or track (gradients)"],
      ["SliderRow", "", "Follows theme label mode: outside / inside / split"],
    ],
  },
  { id: "range", group: "Inputs", name: "RangeSlider", isNew: true, desc: "Two thumbs on one track for min–max ranges.", Demo: RangeDemo, code: `<RangeSlider value={[20, 72]} onChange={setRange} format={(v) => \`$\${v}\`} />` },
  {
    id: "scrub",
    group: "Inputs",
    name: "ScrubField",
    desc: "Number field: drag the label to scrub, click the number to type.",
    Demo: ScrubDemo,
    code: `<ScrubField label="X" value={x} min={0} max={4} step={0.01} onChange={setX} />
<ScrubField label="Size" value={48} step={1} unit="px" onChange={…} />`,
    props: [["icon", "ReactNode", "Replaces the label"], ["unit", "string", "Faint suffix"]],
  },
  { id: "stepper", group: "Inputs", name: "Stepper", isNew: true, desc: "− value + for small integer or stepped values.", Demo: StepperDemo, code: `<Stepper value={cols} min={1} max={12} onChange={setCols} />` },
  { id: "dial", group: "Inputs", name: "Dial", desc: "Rotary knob for 0..1 values.", Demo: DialDemo, code: `<Dial value={v} onChange={setV} size={44} label="60%" />` },
  { id: "segmented", group: "Inputs", name: "Segmented", desc: "Single choice with a sliding highlight. Text, icons or both; neutral or accent.", Demo: SegmentDemo, code: `<Segmented value={q} onChange={setQ} full options={[{ value: "flat", label: "Flat" }, …]} />\n<Segmented accent … />` },
  { id: "tabs", group: "Inputs", name: "Tabs", desc: "Tab strip for switching panel sections.", Demo: TabsDemo, code: `<Tabs value={t} onChange={setT} options={[{ value: "hex", label: "Hex" }, …]} />` },
  { id: "toggles", group: "Inputs", name: "Toggle · Checkbox · Radio", isNew: true, desc: "Switch for on/off, checkbox for lists of options, radio list with descriptions.", Demo: ToggleDemo, code: `<Toggle value={on} onChange={setOn} label="Grid" />\n<Checkbox checked={a} onChange={setA} label="Snap" />\n<RadioList value={r} onChange={setR} options={[{ value: "fit", label: "Fit", desc: "…" }]} />` },
  { id: "chips", group: "Inputs", name: "Chips", isNew: true, desc: "Wrapping tags for presets and filters, single or multiple.", Demo: ChipsDemo, code: `<Chips value={one} onChange={setOne} options={…} />\n<Chips multiple value={tags} onChange={setTags} options={…} />` },
  { id: "select", group: "Inputs", name: "Select · Menu", desc: "Dropdown with a themed popover list and an action menu for any trigger.", Demo: SelectDemo, code: `<SelectRow value={blend} onChange={setBlend} options={[{ value: "normal", label: "Normal" }]} />\n<Menu trigger={(p) => <KnButton {...p}>…</KnButton>} items={[{ label: "Rename", onSelect }]} />` },
  { id: "text", group: "Inputs", name: "Text fields", isNew: true, desc: "Single-line field, auto-growing text area, search and inline rename.", Demo: TextDemo, code: `<TextField value={t} onChange={setT} suffix="px" />\n<TextArea value={prompt} onChange={setPrompt} />\n<SearchField value={q} onChange={setQ} />\n<EditableText value={name} onChange={setName} />` },
  { id: "color", group: "Color", name: "ColorPicker", desc: "Swatch button with a popover picker: SV field, hue strip, HEX / RGB / HSL input, optional swatches.", Demo: ColorDemo, code: `<ColorPicker value={hex} onChange={setHex} swatches={["#ff5a1f", …]} />\n<ColorFields value={hex} onChange={setHex} />  // inline body` },
  { id: "spatial", group: "Spatial", name: "AnchorGrid · Pad", desc: "3×3 anchor picker and an XY pad.", Demo: SpatialDemo, code: `<AnchorGrid value={4} onChange={setAnchor} />\n<Pad x={p.x} y={p.y} onChange={(x, y) => setP({ x, y })} />` },
  { id: "image", group: "Media", name: "ImagePicker", isNew: true, desc: "Pick a texture / cover from options or upload your own (DialKit's image control).", Demo: ImageDemo, code: `<ImagePicker value={url} onChange={setUrl} options={["/a.jpg", "/b.jpg"]} maxSizeMB={10} />` },
  {
    id: "transition",
    group: "Motion",
    name: "TransitionEditor",
    isNew: true,
    desc: "Easing (draggable bezier), Spring (duration + bounce) and Physics (stiffness, damping, mass) with curve and live preview.",
    Demo: TransitionDemo,
    code: `const [t, setT] = useState<TransitionValue>({ type: "spring", visualDuration: 0.4, bounce: 0.25 })
<TransitionEditor value={t} onChange={setT} />

const { duration, easing } = transitionToCss(t)   // "480ms", "linear(0, 0.02, …)"
el.style.transition = \`transform \${duration} \${easing}\``,
    props: [["springPhysics(v)", "", "Motion-compatible stiffness/damping"], ["sampleTransition(v)", "{ duration, at(p) }", "Drive your own animation"]],
  },
  { id: "buttons", group: "Actions", name: "Buttons", desc: "Primary, accent, ghost, danger, outline; small size; icon buttons.", Demo: ButtonsDemo, code: `<KnButton variant="primary">Apply</KnButton>\n<IconButton label="Dark" active>{icon}</IconButton>` },
  { id: "actions", group: "Actions", name: "ButtonGroup", isNew: true, desc: "Row of actions sharing the width — DialKit's action controls.", Demo: ActionsDemo, code: `<ButtonGroup actions={[{ label: "Replay", onClick }, { label: "Reset", variant: "danger", onClick }]} />` },
  { id: "status", group: "Actions", name: "Badge · Kbd · Progress", isNew: true, desc: "Status labels, keyboard hints for shortcuts, progress bars.", Demo: StatusDemo, code: `<Badge tone="ok">Saved</Badge>\n<Kbd keys={["⌘", "K"]} />\n<Progress value={0.6} />  <Progress />  // indeterminate` },
  { id: "lists", group: "Layout", name: "ListRow · MetaRow", desc: "Action rows with icon and chevron, key-value metadata rows.", Demo: ListDemo, code: `<ListRow icon={…} label="Upscale" onClick={…} />\n<MetaRow label="Size" value="1024 × 1024" />` },
  { id: "folder", group: "Layout", name: "Panel · Row · Folder", desc: "Glassy panel, label/control rows (split mode = strict grid), collapsible folders with reset.", Demo: FolderDemo, code: `<Panel title="Material" onClose={…}>\n  <Folder title="Geometry" onReset={…}>\n    <Row label="Mode"><Segmented … /></Row>\n  </Folder>\n</Panel>` },
]

export const GROUPS = ["Patterns", "Inputs", "Color", "Spatial", "Media", "Motion", "Actions", "Layout"]
