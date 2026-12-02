/* Knopika playground: every component on one page, on any ground, with the live theme engine.
   Run `pnpm dev` in the repo root. */
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import "../src/knopika.css"
import "./playground.css"
import {
  Icon, IconButton, Field, SwitchRow, ColorField, Segmented, PanelHead, Caption, Tile, IconWeightContext,
  THEME_DEFAULT, GROUNDS, GROUND_DEFAULT, themeVars, exportCss, ICONS, WEIGHTS, installUISounds, setSoundEnabled,
} from "../src"

function App() {
  const [ground, setGround] = useState(GROUND_DEFAULT)
  const [theme, setTheme] = useState(THEME_DEFAULT)
  const [sound, setSound] = useState(false)
  const [a, setA] = useState(0.6)
  const [b, setB] = useState(24)
  const [sw, setSw] = useState(true)
  const [col, setCol] = useState("#df76a7")
  const [seg, setSeg] = useState<"one" | "two" | "three">("two")
  const [tile, setTile] = useState(1)
  const root = useRef<HTMLDivElement>(null)
  const tv = themeVars(ground, theme)

  useEffect(() => setSoundEnabled(sound), [sound])
  useEffect(() => (root.current ? installUISounds(root.current, () => null) : undefined), [])

  const set = <K extends keyof typeof theme>(k: K, v: (typeof theme)[K]) => setTheme((t) => ({ ...t, [k]: v }))

  return (
    <IconWeightContext.Provider value={theme.iconWeight}>
      <div ref={root} className={`kk-theme kk-root kk-block pg ${tv.dark ? "kk-ground-dark" : ""}`} style={tv.vars as CSSProperties}>
        <header className="pg-head">
          <h1>Knopika</h1>
          <div className="kk-row" style={{ gap: 8 }}>
            {GROUNDS.map((g) => (
              <button key={g.hex} className={`pg-dot ${g.hex === ground ? "is-on" : ""}`} style={{ background: g.hex }} title={g.name} onClick={() => setGround(g.hex)} />
            ))}
            <IconButton variant="ground" icon="speaker" label="Sounds" pressed={sound} onClick={() => setSound(!sound)} />
          </div>
        </header>

        <main className="pg-grid">
          <section className="kk-panel pg-panel">
            <PanelHead eyebrow="Controls">
              <IconButton size="sm" icon="undo" label="Reset" onClick={() => { setA(0.6); setB(24) }} />
            </PanelHead>
            <Field icon="sun" label="Intensity" value={a} min={0} max={1} step={0.01} onChange={setA} />
            <Field icon="width" label="Size" value={b} min={8} max={64} onChange={setB} format={(v) => `${v}px`} />
            <SwitchRow title="Switch row" desc="Title, description and a switch." on={sw} onChange={setSw} />
            <ColorField label="Colour" value={col} onChange={setCol} />
            <Segmented<"one" | "two" | "three"> value={seg} onChange={setSeg} options={[{ v: "one", label: "One" }, { v: "two", label: "Two" }, { v: "three", label: "Three" }]} />
          </section>

          <section className="kk-panel pg-panel">
            <PanelHead eyebrow="Tiles & captions" />
            <Caption title="Caption" desc="Tiles are swatches for presets, textures and colours." />
            <div className="pg-tiles">
              {["#efb94a", "#df76a7", "#3423f5", "#46b9a9", "#295329", "#b3c2cd", "#ffffff", "#000000"].map((c, i) => (
                <Tile key={c} color={c} round={i % 2 === 0} on={tile === i} title={c} onClick={() => setTile(i)} />
              ))}
            </div>
          </section>

          <section className="kk-panel pg-panel">
            <PanelHead eyebrow="Theme engine" />
            <Field icon="angle" label="Radius M" value={theme.radiusMd} min={0} max={40} onChange={(v) => set("radiusMd", v)} format={(v) => `${v}px`} />
            <Field icon="width" label="Control M" value={theme.controlMd} min={32} max={64} onChange={(v) => set("controlMd", v)} format={(v) => `${v}px`} />
            <Field icon="grid" label="Window scale" value={theme.panelScale} min={60} max={120} onChange={(v) => set("panelScale", v)} format={(v) => `${v}%`} />
            <Field icon="pen" label={`Icon weight · ${WEIGHTS[theme.iconWeight]}`} value={theme.iconWeight} min={0} max={6} onChange={(v) => set("iconWeight", v)} />
            <SwitchRow title="Tinted panels" on={theme.tint} onChange={(v) => set("tint", v)} />
            <button className="kk-pill pg-copy" onClick={() => navigator.clipboard?.writeText(exportCss(ground, theme))}>Copy CSS tokens</button>
          </section>

          <section className="kk-panel pg-panel pg-wide">
            <PanelHead eyebrow={`Icons · ${Object.keys(ICONS).length}`} />
            <div className="pg-icons">
              {Object.keys(ICONS).map((n) => (
                <span key={n} title={n}>
                  <Icon name={n} />
                  <i>{n}</i>
                </span>
              ))}
            </div>
          </section>
        </main>
      </div>
    </IconWeightContext.Provider>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
