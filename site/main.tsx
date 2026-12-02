/* Knop site: component catalog + theme studio. `pnpm dev` in the repo root. */
import { useEffect, useMemo, useState } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/inter"
import "@fontsource-variable/manrope"
import "@fontsource-variable/roboto-mono"
import "@fontsource/ibm-plex-mono"
import "../src/kn.css"
import "./site.css"
import { KnopScope, Panel, SearchField, Badge, KnButton, Caption, FloatingPanel, Segmented, MetaRow, Row, Folder, themeToVars, derivePalette, exportCssVars, KnIcons, ThemeStudio, useThemeLibrary, type ThemeLibrary } from "../src/kn"
import { ENTRIES, GROUPS, type Entry } from "./catalog"

type Backdrop = "dots" | "bloom" | "poster"
const backdropOf = (lib: ThemeLibrary) => ((lib.extra.backdrop as Backdrop) ?? "dots")

/** Studio + the site-only preview backdrop switch */
function StudioBody({ lib }: { lib: ThemeLibrary }) {
  return (
    <ThemeStudio lib={lib}>
      <Folder title="Canvas" defaultOpen={false}>
        <Row label="Backdrop" hint="Preview background behind the panels">
          <Segmented<Backdrop> value={backdropOf(lib)} onChange={(v) => lib.setExtra("backdrop", v)} options={[{ value: "dots", label: "Dots" }, { value: "bloom", label: "Bloom" }, { value: "poster", label: "Poster" }]} />
        </Row>
      </Folder>
    </ThemeStudio>
  )
}
import Compositions from "./compositions"

/* ---------- routing (hash) ---------- */
function useRoute() {
  const get = () => location.hash.replace(/^#\/?/, "") || "overview"
  const [r, setR] = useState(get)
  useEffect(() => {
    const on = () => {
      setR(get())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener("hashchange", on)
    return () => window.removeEventListener("hashchange", on)
  }, [])
  return r
}
function useNarrow(q = "(max-width: 1100px)") {
  const [m, setM] = useState(() => typeof matchMedia !== "undefined" && matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [q])
  return m
}

/* ---------- pieces ---------- */
function Code({ code }: { code: string }) {
  const [ok, setOk] = useState(false)
  return (
    <div className="st-codewrap">
      <pre className="st-code kn-scroll">{code}</pre>
      <KnButton
        size="sm"
        className="st-copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code)
            setOk(true)
            setTimeout(() => setOk(false), 1200)
          } catch {
            /* clipboard blocked */
          }
        }}
      >
        {ok ? "Copied" : "Copy"}
      </KnButton>
    </div>
  )
}

function Backdrop({ kind }: { kind: Backdrop }) {
  if (kind === "dots") return <div className="st-backdrop kn-canvas" aria-hidden />
  if (kind === "bloom") return <div className="st-backdrop st-bloom" aria-hidden />
  return (
    <div className="st-backdrop st-poster" aria-hidden>
      <b>Knop</b>
      <i />
      <i />
      <s />
    </div>
  )
}

function Sidebar({ route, narrow }: { route: string; narrow: boolean }) {
  const [q, setQ] = useState("")
  const list = ENTRIES.filter((e) => !q || `${e.name} ${e.desc} ${e.group}`.toLowerCase().includes(q.toLowerCase()))
  if (narrow)
    return (
      <div className="st-topnav">
        <span className="st-brand">
          <b>Knop</b>
        </span>
        <select aria-label="Page" className="kn-select" style={{ flex: 1, color: "var(--kn-text)", border: 0, font: "inherit" }} value={route} onChange={(e) => (location.hash = `#/${e.target.value}`)}>
          <option value="overview">Overview</option>
          <option value="tokens">Theme tokens</option>
          <option value="compositions">Compositions</option>
          {GROUPS.map((g) => (
            <optgroup key={g} label={g}>
              {ENTRIES.filter((e) => e.group === g).map((e) => (
                <option key={e.id} value={`c/${e.id}`}>
                  {e.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
    )
  const link = (href: string, label: string, isNew?: boolean) => (
    <a key={href} href={`#/${href}`} className={route === href ? "is-on" : undefined} aria-current={route === href ? "page" : undefined}>
      <span>{label}</span>
      {isNew && <span className="st-new" title="New" />}
    </a>
  )
  return (
    <aside className="st-side">
      <Panel
        title={
          <span className="st-brand">
            <b>Knop</b>
            <span>panels kit · v1.1</span>
          </span>
        }
      >
        <SearchField value={q} onChange={setQ} placeholder="Find component" />
        <nav className="st-nav" aria-label="Components">
          {!q && (
            <>
              {link("overview", "Overview")}
              {link("tokens", "Theme tokens")}
              {link("compositions", "Compositions")}
            </>
          )}
          {GROUPS.map((g) => {
            const items = list.filter((e) => e.group === g)
            if (!items.length) return null
            return (
              <div key={g} className="st-nav">
                <div className="st-nav-group">{g}</div>
                {items.map((e) => link(`c/${e.id}`, e.name, e.isNew))}
              </div>
            )
          })}
          {q && !list.length && <Caption>Nothing found</Caption>}
        </nav>
        <Caption>
          <span className="st-new" style={{ display: "inline-block", marginRight: 6, verticalAlign: "middle" }} />
          new in this version
        </Caption>
      </Panel>
    </aside>
  )
}

function Overview() {
  const n = ENTRIES.filter((e) => e.isNew).length
  return (
    <>
      <header className="st-head">
        <h1>Knop panels</h1>
        <p>
          Control kit for settings panels: {ENTRIES.length} components, one theme engine. Every control reads <code>--kn-*</code> variables, so edits in the studio on the right apply instantly — and the exported theme drops into any project. {n} components are new, inspired by DialKit.
        </p>
      </header>
      <div className="st-masonry">
        {ENTRIES.filter((e) => !e.wide).map((e) => (
          <Panel
            key={e.id}
            title={
              <a className="st-card-title" href={`#/c/${e.id}`}>
                {e.name}
                {e.isNew && <Badge tone="accent">new</Badge>}
              </a>
            }
          >
            <e.Demo />
          </Panel>
        ))}
        <Panel title="useControls">
          <Caption>Declarative panels from a config object — see the live demo.</Caption>
          <KnButton variant="accent" onClick={() => (location.hash = "#/c/controls")}>
            Open useControls
          </KnButton>
        </Panel>
      </div>
    </>
  )
}

function EntryPage({ e }: { e: Entry }) {
  return (
    <>
      <header className="st-head">
        <span className="st-crumbs">
          <a href="#/overview">Components</a> / {e.group}
        </span>
        <h1>
          {e.name} {e.isNew && <Badge tone="accent">new</Badge>}
        </h1>
        <p>{e.desc}</p>
      </header>
      <div className="st-demo">
        <Panel title="Demo" width={e.wide ? "100%" : 340}>
          <e.Demo />
        </Panel>
        <Panel title="Usage" style={{ flex: "1 1 360px", minWidth: 0 }}>
          <Code code={e.code} />
          {e.props && (
            <table className="st-props">
              <tbody>
                {e.props.map(([a, b, c]) => (
                  <tr key={a}>
                    <td>{a}</td>
                    <td>{b}</td>
                    <td>{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </>
  )
}

function Tokens({ lib }: { lib: ThemeLibrary }) {
  const p = derivePalette(lib.theme)
  const vars = themeToVars(lib.theme)
  const [view, setView] = useState("palette")
  const colors: [string, string, string][] = [
    ["panel", p.panel, "Panel surface (with opacity)"],
    ["panel-solid", p.panelSolid, "Popovers, bubbles"],
    ["well", p.well, "Control background"],
    ["well-hover", p.wellHover, "Hover / active control"],
    ["text", p.text, "Primary ink"],
    ["dim", p.dim, "Labels"],
    ["faint", p.faint, "Captions, hints"],
    ["thumb", p.thumb, "Slider thumb"],
    ["slider-fill", p.sliderFill, "Active part of a track"],
    ["border", p.border, "Panel stroke"],
    ["accent", p.accent, "Accent"],
    ["canvas", p.canvas, "App background"],
  ]
  return (
    <>
      <header className="st-head">
        <h1>Theme tokens</h1>
        <p>
          One panel colour (hue, saturation, lightness, opacity) plus shape knobs → every variable below. Ink colours are a single base at different alpha, so contrast survives any lightness. Current theme: <b>{lib.activeName}</b>
          {lib.modified ? " (edited)" : ""}.
        </p>
      </header>
      <Panel>
        <Segmented value={view} onChange={setView} options={[{ value: "palette", label: "Palette" }, { value: "vars", label: "Variables" }, { value: "use", label: "Use in a project" }]} />
        {view === "palette" && (
          <div className="st-swatches">
            {colors.map(([k, v, d]) => (
              <div key={k} className="st-swatch">
                <i className="kn-checker" style={{ background: `linear-gradient(${v}, ${v}), conic-gradient(#9a9a9a 0 25%, #6e6e6e 0 50%, #9a9a9a 0 75%, #6e6e6e 0) 0 0 / 10px 10px` }} />
                <b>--kn-{k}</b>
                <span>{v}</span>
                <span>{d}</span>
              </div>
            ))}
          </div>
        )}
        {view === "vars" && (
          <div>
            {Object.entries(vars).map(([k, v]) => (
              <MetaRow key={k} label={<code>{k}</code>} value={<code style={{ fontSize: 12 }}>{v}</code>} />
            ))}
          </div>
        )}
        {view === "use" && (
          <>
            <Code
              code={`pnpm add github:Dandycolor/Knop#v1.1.0

// any component file
import "knop/kn.css"
import { KnopScope, Panel, SliderRow, parseTheme, PRESETS } from "knop/kn"

// theme exported from the studio (Export → JSON)
import saved from "./my-theme.json"
const theme = parseTheme(saved)!.theme   // or PRESETS[0].theme

<KnopScope theme={theme}>
  <Panel title="Light">
    <SliderRow label="Intensity" value={v} onChange={setV} />
  </Panel>
</KnopScope>`}
            />
            <Caption>No Tailwind or other runtime needed — plain CSS + React. Without KnopScope the CSS defaults (Graphite) apply. Static CSS for non-React pages:</Caption>
            <Code code={exportCssVars(lib.theme)} />
          </>
        )}
      </Panel>
    </>
  )
}

/* ---------- app ---------- */
function App() {
  const lib = useThemeLibrary({ storageKey: "knop:site:v1" })
  const route = useRoute()
  const narrow = useNarrow()
  const entry = route.startsWith("c/") ? ENTRIES.find((e) => e.id === route.slice(2)) : undefined
  const page = useMemo(() => {
    if (entry) return <EntryPage key={entry.id} e={entry} />
    if (route === "tokens") return <Tokens lib={lib} />
    if (route === "compositions")
      return (
        <>
          <header className="st-head">
            <h1>Compositions</h1>
            <p>Full panels assembled from the kit — light setup, image details, actions, appearance, typography, edit & upscale.</p>
          </header>
          <div className="tw">
            <Compositions />
          </div>
        </>
      )
    return <Overview />
  }, [route, entry, lib])

  useEffect(() => {
    document.title = entry ? `${entry.name} — Knop` : "Knop — components & theme studio"
  }, [entry])

  return (
    <KnopScope theme={lib.theme} className={`st-app ${narrow ? "is-narrow" : ""}`} style={{ background: "var(--kn-canvas)" }}>
      <Backdrop kind={backdropOf(lib)} />
      <Sidebar route={route} narrow={narrow} />
      <main className="st-main">{page}</main>
      {narrow ? (
        <FloatingPanel title="Theme studio" position="bottom-right" defaultOpen={false} width={312} icon={KnIcons.sliders}>
          <StudioBody lib={lib} />
        </FloatingPanel>
      ) : (
        <aside className="st-studio" aria-label="Theme studio">
          <Panel title="Theme studio">
            <StudioBody lib={lib} />
          </Panel>
        </aside>
      )}
    </KnopScope>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
