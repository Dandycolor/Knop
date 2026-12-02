import { useRef, useState } from 'react'
import {
  Panel, Row, Folder, ListRow, MetaRow,
  Segmented, Tabs, SliderRow, SliderTrack, HUE_TRACK,
  ScrubField, SelectRow, ColorPicker, KnButton, IconButton,
} from '../src/kn'

const backIcon = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 2L4 6l4 4" />
  </svg>
)

function BackHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 font-semibold" style={{ padding: '2px 0' }}>
      <span style={{ color: 'var(--kn-dim)' }}>{backIcon}</span>
      {title}
    </div>
  )
}

/** Панель промпта и метаданных (левая на референсе). */
function ImageDetailsPanel() {
  const [w, setW] = useState(1024)
  const [h, setH] = useState(1024)
  const [prompt, setPrompt] = useState(
    'Bold typographic poster on an off-white paper background with subtle grain, dust, and vintage print texture.',
  )
  return (
    <Panel width={300}>
      <div className="flex gap-2">
        <ScrubField label="W" value={w} min={16} max={8192} step={1} onChange={setW} />
        <ScrubField label="H" value={h} min={16} max={8192} step={1} onChange={setH} />
      </div>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        aria-label="Prompt"
        className="kn-focus w-full resize-none outline-none"
        style={{
          background: 'var(--kn-well)',
          borderRadius: 'var(--kn-ctl-radius)',
          padding: 10,
          color: 'var(--kn-text)',
          lineHeight: 1.5,
        }}
      />
      <div>
        <MetaRow label="Type" value="Raster" />
        <MetaRow label="Visibility" value="Private" />
        <MetaRow label="Model" value="Recraft V3" />
        <MetaRow label="Artistic level" value="Eccentric" />
        <MetaRow label="Style" value="Spanish Pencil" />
      </div>
      <Row label="Palette">
        <div className="flex overflow-hidden" style={{ borderRadius: 'var(--kn-ctl-radius)', height: 18, width: 160 }}>
          {['#ece7df', '#b9b2a6', '#d94f2b', '#7a1710', '#191715'].map((c) => (
            <span key={c} className="h-full flex-1" style={{ background: c }} />
          ))}
        </div>
      </Row>
      <KnButton variant="primary" style={{ width: '100%' }}>Apply to new image</KnButton>
    </Panel>
  )
}

/** Панель действий с табами и списком. */
function ActionsPanel() {
  const [tab, setTab] = useState('actions')
  const [last, setLast] = useState('')
  const item = (label: string) => (
    <ListRow
      key={label}
      label={label}
      onClick={() => setLast(label)}
      icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="7" cy="7" r="4.5" /><path d="M7 4.5v2.5l1.7 1.2" /></svg>}
    />
  )
  return (
    <Panel width={300}>
      <Tabs value={tab} onChange={setTab} options={[{ value: 'actions', label: 'Actions' }, { value: 'details', label: 'Image details' }]} />
      {tab === 'actions' ? (
        <>
          {item('Generate variations')}
          {item('Remove bg')}
          {item('Edit area')}
          {item('Use in mockup')}
          {item('Vectorize')}
          {item('Upscale')}
          {item('Adjust colors')}
          <KnButton variant="primary" style={{ width: '100%' }}>Export</KnButton>
          {last && <p style={{ color: 'var(--kn-faint)', fontSize: 'calc(var(--kn-fs) - 2px)' }}>Last action: “{last}”</p>}
        </>
      ) : (
        <div>
          <MetaRow label="Created" value="12 Nov 2026" />
          <MetaRow label="Size" value="1024 × 1024" />
          <MetaRow label="Format" value="PNG" />
        </div>
      )}
    </Panel>
  )
}

/** Панель Appearance + Color с фолдерами. */
function AppearancePanel() {
  const [blend, setBlend] = useState('ai')
  const [tex, setTex] = useState('yes')
  const [tile, setTile] = useState('none')
  const [hue, setHue] = useState(0.15)
  const [sat, setSat] = useState(60)
  const [bri, setBri] = useState(45)
  const [con, setCon] = useState(10)
  const [op, setOp] = useState(100)
  return (
    <Panel width={300}>
      <Folder title="Appearance">
        <Row label="Blend mode">
          <SelectRow value={blend} onChange={setBlend} options={[
            { value: 'ai', label: 'AI generated' },
            { value: 'normal', label: 'Normal' },
            { value: 'multiply', label: 'Multiply' },
          ]} />
        </Row>
        <Row label="Show texture">
          <Segmented value={tex} onChange={setTex} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
        </Row>
        <Row label="Tiling">
          <SelectRow value={tile} onChange={setTile} options={[
            { value: 'none', label: 'None' },
            { value: 'repeat', label: 'Repeat' },
            { value: 'mirror', label: 'Mirror' },
          ]} />
        </Row>
      </Folder>
      <Folder title="Color">
        <Row label="Hue"><SliderTrack value={hue} onChange={setHue} track={HUE_TRACK} aria-label="Hue" /></Row>
        <SliderRow label="Saturation" value={sat} onChange={setSat} />
        <SliderRow label="Brightness" value={bri} onChange={setBri} />
        <SliderRow label="Contrast" value={con} min={-100} max={100} onChange={setCon} />
        <SliderRow label="Opacity" value={op} onChange={setOp} format={(v) => `${Math.round(v)}%`} />
      </Folder>
    </Panel>
  )
}

const alignIcon = (d: 'l' | 'c' | 'r') => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
    {d === 'l' && <path d="M1.5 2.5h10M1.5 6.5h6M1.5 10.5h8" />}
    {d === 'c' && <path d="M1.5 2.5h10M3.5 6.5h6M2.5 10.5h8" />}
    {d === 'r' && <path d="M1.5 2.5h10M5.5 6.5h6M3.5 10.5h8" />}
  </svg>
)

/** Панель типографики. */
function TextPanel() {
  const [face, setFace] = useState('helvetica')
  const [size, setSize] = useState(48)
  const [weight, setWeight] = useState('bold')
  const [lh, setLh] = useState(1.2)
  const [ls, setLs] = useState(0)
  const [color, setColor] = useState('#ffffff')
  const [align, setAlign] = useState('l')
  return (
    <Panel title="Text" width={300}>
      <Row label="Typeface">
        <SelectRow full value={face} onChange={setFace} options={[
          { value: 'helvetica', label: 'Helvetica Neue' },
          { value: 'manrope', label: 'Manrope' },
          { value: 'plex', label: 'IBM Plex Mono' },
        ]} />
      </Row>
      <Row label="Font size"><ScrubField value={size} min={6} max={400} step={1} onChange={setSize} /></Row>
      <Row label="Weight">
        <SelectRow full value={weight} onChange={setWeight} options={[
          { value: 'regular', label: 'Regular' },
          { value: 'medium', label: 'Medium' },
          { value: 'bold', label: 'Bold' },
        ]} />
      </Row>
      <Row label="Line height"><ScrubField label="A≡" value={lh} min={0.6} max={3} step={0.05} onChange={setLh} /></Row>
      <Row label="Letter spacing"><ScrubField label="|A|" value={ls} min={-10} max={40} step={0.5} unit="%" onChange={setLs} /></Row>
      <Row label="Color"><ColorPicker value={color} onChange={setColor} /></Row>
      <Row label="Alignment">
        <Segmented
          value={align}
          onChange={setAlign}
          options={[
            { value: 'l', icon: alignIcon('l'), title: 'Left' },
            { value: 'c', icon: alignIcon('c'), title: 'Center' },
            { value: 'r', icon: alignIcon('r'), title: 'Right' },
          ]}
        />
      </Row>
    </Panel>
  )
}

/** Панели Edit area и Upscale. */
function EditUpscalePanels() {
  const [sel, setSel] = useState('lasso')
  const [mode, setMode] = useState('add')
  const [mask, setMask] = useState('yes')
  const [model, setModel] = useState('crisp')
  const [factor, setFactor] = useState('4x')
  return (
    <div className="flex flex-col gap-5">
      <Panel width={300}>
        <BackHeader title="Edit area" />
        <Row label="Selection">
          <SelectRow full value={sel} onChange={setSel} options={[
            { value: 'lasso', label: 'Lasso' },
            { value: 'brush', label: 'Brush' },
            { value: 'rect', label: 'Rectangle' },
          ]} />
        </Row>
        <Row label="Mode">
          <Segmented value={mode} onChange={setMode} options={[{ value: 'add', label: '+' }, { value: 'sub', label: '−' }]} aria-label="Selection mode" />
        </Row>
        <Row label="Show mask">
          <Segmented value={mask} onChange={setMask} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
        </Row>
        <div className="flex gap-2">
          <KnButton variant="primary" style={{ flex: 1 }}>Erase area</KnButton>
          <IconButton label="Cut out" style={{ height: 36, width: 36, borderRadius: 'var(--kn-ctl-radius)' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="4" cy="4" r="2" /><circle cx="4" cy="10" r="2" /><path d="M5.5 5 12 11.5M5.5 9 12 3" /></svg>
          </IconButton>
        </div>
      </Panel>
      <Panel width={300}>
        <BackHeader title="Upscale" />
        <Row label="Model">
          <SelectRow full value={model} onChange={setModel} options={[
            { value: 'crisp', label: 'Recraft Crisp' },
            { value: 'smooth', label: 'Recraft Smooth' },
          ]} />
        </Row>
        <Row label="Factor">
          <Segmented full value={factor} onChange={setFactor} options={[
            { value: '2x', label: '2x' }, { value: '4x', label: '4x' }, { value: '6x', label: '6x' }, { value: '8x', label: '8x' },
          ]} />
        </Row>
        <MetaRow label="Output" value={`${1024 * parseInt(factor)} × ${1024 * parseInt(factor)}`} />
        <KnButton variant="primary" style={{ width: '100%' }}>Upscale</KnButton>
      </Panel>
    </div>
  )
}

/* ---------------- Light · Custom HDRI ---------------- */

const eyeIcon = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1.5 7s2-3.5 6-3.5S13 7 13 7s-2 3.5-6 3.5S1 7 1 7z" />
    <circle cx="7" cy="7" r="1.8" />
  </svg>
)
const eyeOffIcon = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3l8 8M5.6 4.1A6.4 6.4 0 0 1 7 3.5c4 0 6 3.5 6 3.5a11 11 0 0 1-1.7 2.1M9.9 9.9A5.9 5.9 0 0 1 7 10.5C3 10.5 1 7 1 7a11.6 11.6 0 0 1 2-2.2" />
  </svg>
)
const trashIcon = (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3.5h9M5 3V2h3v1.5M3.5 3.5l.5 7h5l.5-7" />
  </svg>
)
const plusIcon = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M6 2v8M2 6h8" />
  </svg>
)
const sparkleIcon = (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6.5 1.5l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3L2 6l3.3-1.2z" />
    <path d="M10.5 9.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z" />
  </svg>
)

interface LightCfg {
  id: number
  name: string
  color: string
  shape: string
  on: boolean
  x: number // 0..1 on the map
  y: number
  brightness: number
  size: number
  aspect: number
  softness: number
  around: number
  height: number
}

const LIGHT_PRESETS = ['3 Point', '2 Panels', 'Top Strip', 'Ring', 'Rim', 'Soft Box', 'Sunset']

/** Панель света со старого интерфейса, пересобранная на ките. */
function LightPanel() {
  const [tab, setTab] = useState('lights')
  const [lights, setLights] = useState<LightCfg[]>([
    { id: 1, name: 'Panel L', color: '#5ee08a', shape: 'soft', on: true, x: 0.3, y: 0.58, brightness: 80, size: 55, aspect: 1, softness: 60, around: 40, height: 60 },
    { id: 2, name: 'Panel R', color: '#f5f2ec', shape: 'round', on: true, x: 0.74, y: 0.42, brightness: 65, size: 40, aspect: 1, softness: 70, around: 320, height: 55 },
    { id: 3, name: 'Top', color: '#8ab8ff', shape: 'strip', on: true, x: 0.52, y: 0.2, brightness: 50, size: 34, aspect: 3, softness: 80, around: 0, height: 90 },
  ])
  const [selId, setSelId] = useState(1)
  const [preset, setPreset] = useState('')
  const mapRef = useRef<HTMLDivElement>(null)
  const sel = lights.find((l) => l.id === selId) ?? lights[0]

  const patchLight = (id: number, p: Partial<LightCfg>) =>
    setLights((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)))
  const addLight = (x = 0.5, y = 0.5) => {
    const id = Date.now()
    setLights((ls) => [
      ...ls,
      { id, name: `Panel ${String.fromCharCode(65 + ls.length)}`, color: '#ffd98a', shape: 'round', on: true, x, y, brightness: 70, size: 45, aspect: 1, softness: 60, around: 0, height: 50 },
    ])
    setSelId(id)
  }
  const mapPoint = (e: { clientX: number; clientY: number }) => {
    const r = mapRef.current?.getBoundingClientRect()
    if (!r) return { x: 0.5, y: 0.5 }
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }
  }

  return (
    <Panel width={300}>
      {/* header */}
      <div className="flex items-center justify-between" style={{ padding: '2px 0' }}>
        <div className="flex items-center gap-2 font-semibold">
          <button type="button" aria-label="Back" className="kn-focus cursor-pointer rounded-md" style={{ color: 'var(--kn-dim)' }}>
            {backIcon}
          </button>
          Light · Custom HDRI
        </div>
        <button type="button" aria-label="Close panel" className="kn-focus cursor-pointer rounded-md" style={{ color: 'var(--kn-dim)' }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M2 2l8 8M10 2l-8 8" />
          </svg>
        </button>
      </div>

      {/* interactive light map */}
      <div
        ref={mapRef}
        role="application"
        aria-label="Light map"
        className="kn-focus touch-none"
        style={{
          height: 118,
          background: 'var(--kn-canvas)',
          borderRadius: 'var(--kn-ctl-radius)',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: 'inset 0 0 0 1px var(--kn-ctl-border)',
        }}
        onDoubleClick={(e) => {
          const p = mapPoint(e)
          addLight(p.x, p.y)
        }}
      >
        {lights.map((l) => {
          const w = 14 + l.size * 0.35
          return (
            <div
              key={l.id}
              role="button"
              aria-label={`Move ${l.name}`}
              className="cursor-grab active:cursor-grabbing"
              style={{
                position: 'absolute',
                left: `${l.x * 100}%`,
                top: `${l.y * 100}%`,
                transform: 'translate(-50%, -50%)',
                width: w,
                height: Math.max(8, w / l.aspect),
                borderRadius: 999,
                background: `radial-gradient(closest-side, ${l.color} 0%, transparent 78%)`,
                opacity: l.on ? 0.35 + (l.brightness / 100) * 0.65 : 0.15,
                filter: `blur(${(l.softness / 100) * 3}px)`,
                outline: l.id === sel?.id ? '1.5px solid var(--kn-text)' : 'none',
                outlineOffset: 3,
              }}
              onPointerDown={(e) => {
                e.stopPropagation()
                setSelId(l.id)
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (e.buttons !== 1) return
                patchLight(l.id, mapPoint(e))
              }}
            />
          )
        })}
      </div>
      <p style={{ color: 'var(--kn-faint)', fontSize: 'calc(var(--kn-fs) - 2px)', textAlign: 'center' }}>
        Drag a light on the map · double-click to add one
      </p>
      <KnButton variant="ghost" style={{ width: '100%' }}>{sparkleIcon}Place highlight on model</KnButton>

      {/* presets */}
      <div>
        <p className="font-medium" style={{ color: 'var(--kn-faint)', fontSize: 'calc(var(--kn-fs) - 2px)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6, textAlign: 'center' }}>
          Presets
        </p>
        <div className="flex flex-wrap justify-center" style={{ gap: 6 }}>
          {LIGHT_PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPreset(p)}
              className="kn-focus cursor-pointer transition-colors duration-150"
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--kn-ctl-radius)',
                fontSize: 'calc(var(--kn-fs) - 1px)',
                background: preset === p ? 'var(--kn-well-hover)' : 'var(--kn-well)',
                color: preset === p ? 'var(--kn-text)' : 'var(--kn-dim)',
                boxShadow: preset === p ? 'inset 0 0 0 1px var(--kn-ctl-border)' : 'none',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <Tabs value={tab} onChange={setTab} options={[{ value: 'lights', label: 'Lights' }, { value: 'environment', label: 'Environment' }]} />

      {tab === 'lights' ? (
        <>
          {/* light list */}
          <div className="flex flex-col" style={{ gap: 4 }}>
            {lights.map((l) => (
              <div
                key={l.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelId(l.id)}
                onKeyDown={(e) => e.key === 'Enter' && setSelId(l.id)}
                className="kn-focus flex cursor-pointer items-center gap-2.5 transition-colors duration-150"
                style={{
                  padding: '4px 6px 4px 10px',
                  borderRadius: 'var(--kn-ctl-radius)',
                  background: l.id === sel?.id ? 'var(--kn-well-hover)' : 'var(--kn-well)',
                }}
              >
                <span style={{ width: 9, height: 9, borderRadius: 999, background: l.on ? l.color : 'var(--kn-faint)', flexShrink: 0 }} />
                <span className="flex-1" style={{ color: l.on ? 'var(--kn-text)' : 'var(--kn-dim)' }}>
                  {l.name}
                </span>
                <IconButton label={l.on ? `Hide ${l.name}` : `Show ${l.name}`} onClick={(e) => { e.stopPropagation(); patchLight(l.id, { on: !l.on }) }}>
                  {l.on ? eyeIcon : eyeOffIcon}
                </IconButton>
                <IconButton
                  label={`Delete ${l.name}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    setLights((ls) => ls.filter((x) => x.id !== l.id))
                  }}
                >
                  {trashIcon}
                </IconButton>
              </div>
            ))}
          </div>
          <KnButton variant="ghost" style={{ width: '100%' }} onClick={() => addLight()}>
            {plusIcon}Add light
          </KnButton>

          {/* selected light editor */}
          {sel && (
            <>
              <p className="font-medium" style={{ color: 'var(--kn-faint)', fontSize: 'calc(var(--kn-fs) - 2px)', letterSpacing: '0.08em', textTransform: 'uppercase', textAlign: 'center' }}>
                {sel.name}
              </p>
              <Segmented
                full
                value={sel.shape}
                onChange={(shape) => patchLight(sel.id, { shape })}
                options={[{ value: 'round', label: 'Round' }, { value: 'soft', label: 'Soft box' }, { value: 'strip', label: 'Strip' }]}
                aria-label="Light shape"
              />
              <SliderRow label="Brightness" value={sel.brightness} onChange={(brightness) => patchLight(sel.id, { brightness })} format={(v) => `${Math.round(v)}%`} />
              <SliderRow label="Size" value={sel.size} onChange={(size) => patchLight(sel.id, { size })} />
              <SliderRow label="Aspect" value={sel.aspect} min={0.2} max={5} step={0.1} onChange={(aspect) => patchLight(sel.id, { aspect })} format={(v) => v.toFixed(1)} />
              <SliderRow label="Softness" value={sel.softness} onChange={(softness) => patchLight(sel.id, { softness })} format={(v) => `${Math.round(v)}%`} />
              <Row label="Colour">
                <ColorPicker value={sel.color} onChange={(color) => patchLight(sel.id, { color })} />
              </Row>
              <SliderRow label="Around" value={sel.around} min={0} max={360} onChange={(around) => patchLight(sel.id, { around })} format={(v) => `${Math.round(v)}°`} />
              <SliderRow label="Height" value={sel.height} onChange={(height) => patchLight(sel.id, { height })} format={(v) => `${Math.round(v)}%`} />
            </>
          )}
        </>
      ) : (
        <>
          <Row label="HDRI">
            <SelectRow full value="studio" onChange={() => {}} options={[
              { value: 'studio', label: 'Studio' },
              { value: 'loft', label: 'Loft' },
              { value: 'garage', label: 'Garage' },
            ]} />
          </Row>
          <SliderRow label="Rotation" value={120} min={0} max={360} onChange={() => {}} format={(v) => `${Math.round(v)}°`} />
          <SliderRow label="Intensity" value={70} onChange={() => {}} format={(v) => `${Math.round(v)}%`} />
          <Row label="Background">
            <Segmented value="solid" onChange={() => {}} options={[{ value: 'solid', label: 'Solid' }, { value: 'transparent', label: 'Alpha' }]} />
          </Row>
        </>
      )}
    </Panel>
  )
}

export default function PanelsPage() {
  return (
    <div className="flex flex-wrap items-start gap-5">
      <LightPanel />
      <ImageDetailsPanel />
      <ActionsPanel />
      <AppearancePanel />
      <TextPanel />
      <EditUpscalePanels />
    </div>
  )
}
