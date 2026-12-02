"use client"

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react"
import { KnButton } from "./Buttons"
import { ColorPicker } from "./Color"
import { ImagePicker } from "./Media"
import { Folder, Row } from "./Panel"
import { SelectRow } from "./Select"
import { Segmented, Toggle } from "./Segmented"
import { SliderRow } from "./Slider"
import { Pad } from "./Spatial"
import { TextArea, TextField } from "./Text"
import { TransitionEditor, type TransitionValue } from "./Transition"

/* Declarative controls, DialKit-style: describe values with a plain object,
   get them back with the same shape plus a ready-made panel body.

   const kit = useControls({
     radius: [24, 0, 64],          // slider [default, min, max, step?]
     opacity: 0.8,                 // inferred slider (0..1)
     visible: true,                // toggle
     title: "Hello",               // text
     accent: "#a78bfa",            // colour
     layout: { type: "select", options: ["stack", "grid"] },
     origin: { type: "pad" },      // { x, y }
     motion: { type: "transition", value: { type: "spring", visualDuration: 0.3, bounce: 0.2 } },
     replay: { type: "action" },   // button → onAction("replay")
     shadow: { blur: [12, 0, 40], _collapsed: true },   // folder
   })
   kit.values.radius  ·  <ControlsBody kit={kit} />                                           */

type Num = number
type SpecObj =
  | { type: "slider"; value: Num; min: Num; max: Num; step?: Num; format?: (v: Num) => string; label?: string }
  | { type: "select"; options: readonly (string | { readonly value: string; readonly label: string })[]; value?: string; label?: string; segmented?: boolean }
  | { type: "color"; value: string; swatches?: readonly string[]; label?: string }
  | { type: "text"; value: string; multiline?: boolean; placeholder?: string; label?: string }
  | { type: "pad"; value?: { readonly x: Num; readonly y: Num }; label?: string }
  | { type: "image"; options?: readonly string[]; value?: string | null; label?: string }
  | { type: "transition"; value: TransitionValue; label?: string }
  | { type: "action"; label?: string }
export type ControlSpec = Num | boolean | string | readonly [Num, Num, Num] | readonly [Num, Num, Num, Num] | SpecObj | ControlsConfig

export interface ControlsConfig {
  [key: string]: ControlSpec | boolean | undefined
  _collapsed?: boolean
}

type ValueOf<S> = S extends number
  ? number
  : S extends boolean
    ? boolean
    : S extends string
      ? string
      : S extends readonly [number, number, number] | readonly [number, number, number, number]
        ? number
        : S extends { type: "slider" }
          ? number
          : S extends { type: "select"; options: readonly (infer O)[] }
            ? O extends string
              ? O
              : O extends { value: infer V }
                ? V
                : string
            : S extends { type: "color" | "text" }
              ? string
              : S extends { type: "pad" }
                ? { x: number; y: number }
                : S extends { type: "image" }
                  ? string | null
                  : S extends { type: "transition" }
                    ? TransitionValue
                    : S extends { type: "action" }
                      ? never
                      : S extends object
                        ? ControlValues<S>
                        : never
export type ControlValues<C> = { -readonly [K in keyof C as K extends "_collapsed" ? never : C[K] extends { type: "action" } ? never : K]: ValueOf<C[K]> }

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
const isFolder = (v: unknown): v is ControlsConfig => isObj(v) && !("type" in v)
const isHex = (s: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)

function defaults(cfg: ControlsConfig): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, s] of Object.entries(cfg)) {
    if (k.startsWith("_") || s === undefined) continue
    if (Array.isArray(s)) out[k] = s[0]
    else if (isFolder(s)) out[k] = defaults(s)
    else if (isObj(s)) {
      const t = s as { type: string; value?: unknown; options?: unknown[] }
      if (t.type === "action") continue
      if (t.type === "select") {
        const o = t.options?.[0]
        out[k] = t.value ?? (isObj(o) ? o.value : o)
      } else if (t.type === "pad") out[k] = t.value ?? { x: 0.5, y: 0.5 }
      else if (t.type === "image") out[k] = t.value ?? null
      else out[k] = t.value
    } else out[k] = s
  }
  return out
}

const setIn = (o: Record<string, unknown>, path: string[], v: unknown): Record<string, unknown> =>
  path.length === 1 ? { ...o, [path[0]]: v } : { ...o, [path[0]]: setIn((o[path[0]] as Record<string, unknown>) ?? {}, path.slice(1), v) }

const humanize = (k: string) => k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase())

export interface ControlsKit<C extends ControlsConfig> {
  config: C
  values: ControlValues<C>
  /** set a value by dot path: set("shadow.blur", 8) */
  set: (path: string, v: unknown) => void
  setValues: (v: Partial<ControlValues<C>>) => void
  reset: () => void
  onAction?: (path: string) => void
}

export function useControls<const C extends ControlsConfig>(config: C, opts: { onAction?: (path: string) => void; initial?: Partial<ControlValues<C>> } = {}): ControlsKit<C> {
  const cfgRef = useRef(config)
  const base = useMemo(() => defaults(cfgRef.current), [])
  const [values, setV] = useState<Record<string, unknown>>(() => ({ ...base, ...(opts.initial as object) }))
  const set = useCallback((path: string, v: unknown) => setV((o) => setIn(o, path.split("."), v)), [])
  return {
    config: cfgRef.current,
    values: values as ControlValues<C>,
    set,
    setValues: (v) => setV((o) => ({ ...o, ...(v as object) })),
    reset: () => setV(base),
    onAction: opts.onAction,
  }
}

/** Renders every control of a kit. Put it inside a <Panel> or <FloatingPanel>. */
export function ControlsBody<C extends ControlsConfig>({ kit }: { kit: ControlsKit<C> }) {
  return <>{renderLevel(kit.config, kit.values as Record<string, unknown>, [], kit)}</>
}

function renderLevel(cfg: ControlsConfig, vals: Record<string, unknown>, path: string[], kit: ControlsKit<any>): ReactNode[] {
  return Object.entries(cfg).map(([k, s]) => {
    if (k.startsWith("_") || s === undefined) return null
    const p = [...path, k]
    const id = p.join(".")
    const v = vals?.[k]
    const set = (nv: unknown) => kit.set(id, nv)
    const label = (isObj(s) && typeof s.label === "string" ? s.label : null) ?? humanize(k)

    if (Array.isArray(s)) {
      const [, min, max, step] = s
      return <SliderRow key={id} label={label} value={v as number} min={min} max={max} step={step ?? (max - min <= 2 ? 0.01 : 1)} onChange={set} />
    }
    if (typeof s === "number") {
      const max = s <= 1 ? 1 : Math.max(10, Math.ceil((s * 2) / 10) * 10)
      return <SliderRow key={id} label={label} value={v as number} min={0} max={max} step={max <= 1 ? 0.01 : 1} onChange={set} />
    }
    if (typeof s === "boolean")
      return (
        <Row key={id} label={label}>
          <Toggle value={v as boolean} onChange={set} label={label} />
        </Row>
      )
    if (typeof s === "string")
      return isHex(s) ? (
        <Row key={id} label={label}>
          <ColorPicker value={v as string} onChange={set} label={label} />
        </Row>
      ) : (
        <Row key={id} label={label}>
          <TextField value={v as string} onChange={set} aria-label={label} />
        </Row>
      )
    if (isFolder(s))
      return (
        <Folder key={id} title={label} defaultOpen={!s._collapsed}>
          {renderLevel(s, v as Record<string, unknown>, p, kit)}
        </Folder>
      )
    const t = s as SpecObj
    switch (t.type) {
      case "slider":
        return <SliderRow key={id} label={label} value={v as number} min={t.min} max={t.max} step={t.step ?? 1} format={t.format} onChange={set} />
      case "select": {
        const opts = t.options.map((o) => (typeof o === "string" ? { value: o, label: humanize(o) } : o))
        return (
          <Row key={id} label={label}>
            {t.segmented || opts.length <= 3 ? <Segmented value={v as string} onChange={set} options={opts} aria-label={label} /> : <SelectRow full value={v as string} onChange={set} options={opts} />}
          </Row>
        )
      }
      case "color":
        return (
          <Row key={id} label={label}>
            <ColorPicker value={v as string} onChange={set} label={label} swatches={t.swatches ? [...t.swatches] : undefined} />
          </Row>
        )
      case "text":
        return t.multiline ? (
          <div key={id} className="kn-stack is-tight">
            <span className="kn-row-label">{label}</span>
            <TextArea value={v as string} onChange={set} placeholder={t.placeholder} aria-label={label} />
          </div>
        ) : (
          <Row key={id} label={label}>
            <TextField value={v as string} onChange={set} placeholder={t.placeholder} aria-label={label} />
          </Row>
        )
      case "pad": {
        const pv = v as { x: number; y: number }
        return (
          <Row key={id} label={label}>
            <Pad x={pv.x} y={pv.y} onChange={(x, y) => set({ x, y })} size={96} aria-label={label} />
          </Row>
        )
      }
      case "image":
        return (
          <div key={id} className="kn-stack is-tight">
            <span className="kn-row-label">{label}</span>
            <ImagePicker value={v as string | null} onChange={set} options={t.options ? [...t.options] : undefined} />
          </div>
        )
      case "transition":
        return (
          <Folder key={id} title={label}>
            <TransitionEditor value={v as TransitionValue} onChange={set} />
          </Folder>
        )
      case "action":
        return (
          <KnButton key={id} variant="ghost" onClick={() => kit.onAction?.(id)}>
            {label}
          </KnButton>
        )
    }
    return null
  })
}

/** Values as pretty JSON — handy for a "Copy values" button. */
export const controlsToJson = (values: unknown) => JSON.stringify(values, (_, v) => (typeof v === "number" ? +v.toFixed(4) : v), 2)
