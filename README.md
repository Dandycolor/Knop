# Knop

**Live catalog & theme studio:** https://knop-seven.vercel.app (rebuilds on every push to `main`)

> Package name: `knop` (the design system itself is still called Knopika).
Sava's UI design system: tokens, a theme engine that derives every colour from one background,
React components, an icon set, UI sounds and draggable windows. Used by [Pólya](https://github.com/Dandycolor/Polya)
and meant for every other tool.

## Use in a project

```bash
pnpm add github:Dandycolor/Knop#v1.1.0
```

The package ships TypeScript sources (no build step). In Next.js add it to `transpilePackages`:

```js
// next.config.mjs
export default { transpilePackages: ["knop"] }
```

```tsx
import "knop/knop.css"
import { Field, Segmented, IconButton, THEME_DEFAULT, GROUND_DEFAULT, themeVars } from "knop"

const tv = themeVars(GROUND_DEFAULT, THEME_DEFAULT)
<div className={`kk-theme kk-root kk-block ${tv.dark ? "kk-ground-dark" : ""}`} style={tv.vars}>…</div>
```

- `.kk-theme` — the element that carries the theme variables (default tokens live there).
- `.kk-root` — base typography and box-sizing for everything inside.
- `.kk-block` — the Block style (the one in use).

To update a project, tag a new version here and bump the tag in its `package.json`.

## Knop panels (`knop/kn`) — new in 1.1

A control kit for settings panels (DialKit-style): glassy panels, sliders with label modes, scrub fields,
dials, segmented controls, selects, colour picker, XY pad, easing/spring editor, image picker, presets bar,
floating panels and a declarative `useControls` API. Plain CSS + React — no Tailwind needed.

```tsx
import "knop/kn.css"
import { KnopScope, Panel, SliderRow, PRESETS, parseTheme } from "knop/kn"

const theme = PRESETS.find((p) => p.id === "polya")!.theme   // or parseTheme(jsonFromStudio)!.theme

<KnopScope theme={theme}>
  <Panel title="Light">
    <SliderRow label="Intensity" value={v} onChange={setV} />
  </Panel>
</KnopScope>
```

```tsx
// declarative panel
const kit = useControls({ radius: [24, 0, 64], visible: true, accent: "#a78bfa", shadow: { blur: [12, 0, 40] } })
<Panel title="Card"><ControlsBody kit={kit} /></Panel>     // kit.values.radius …
```

**Theme studio in your app**: `ThemeStudioPanel` + `useThemeLibrary({ base })` float the studio over the
real UI (dev only), with a "Save to theme file" hook — see the ThemeStudio page on the site.

**Site** (`pnpm dev`): every component with a live demo, usage and props, plus the **theme studio** —
pick a built-in or your own theme, edit it, save / save as / duplicate / rename / delete (kept in localStorage),
import JSON, export CSS variables / JSON / Tailwind. `pnpm build:site` → `site/dist` (static; `vercel.json` included).

| file | what |
| --- | --- |
| `src/kn/theme.ts` | `KnopTheme`, `PRESETS`, `derivePalette`, `themeToVars`, `exportCssVars` / `exportJson` / `exportTailwind`, `parseTheme`, `patchTheme` |
| `src/kn/*.tsx` | components (`Panel`, `Row`, `Folder`, `SliderRow`, `RangeSlider`, `ScrubField`, `Stepper`, `Dial`, `Segmented`, `Tabs`, `Toggle`, `Checkbox`, `RadioList`, `Chips`, `SelectRow`, `Menu`, `ColorPicker`, `AnchorGrid`, `Pad`, `TextField`, `TextArea`, `SearchField`, `ImagePicker`, `TransitionEditor`, `KnButton`, `IconButton`, `ButtonGroup`, `Kbd`, `Badge`, `Progress`, `PresetBar`, `FloatingPanel`, `useControls`) |
| `src/kn.css` | all `kn-*` styles, driven by `--kn-*` variables |
| `site/` | catalog + theme studio |

The classic Knopika ground UI below (`kk-*`) is unchanged; its playground moved to `pnpm dev:kk`.

## Modules

| import | what |
| --- | --- |
| `knop/kk` | `Icon`, `Shape`, `IconButton`, `Range`, `Field`, `Switch`, `SwitchRow`, `ColorField`, `Segmented`, `PanelHead`, `Caption`, `Tile`, `IconWeightContext` |
| `knop/theme` | `THEME_DEFAULT`, `GROUND_DEFAULT`, `GROUNDS`, `groundTokens`, `themeVars`, `sizeVars`, tuner rows, fonts, `exportCss` / `exportJson` |
| `knop/icons` | `ICONS`, `IX` (Iconoteka weights), `SHAPES`, `WEIGHTS` |
| `knop/sounds` | `UISound`, `installUISounds`, `setSoundEnabled` |
| `knop/drag` | `usePanelDrag` — windows that drag off their dock and snap back |
| `knop/knop.css` | tokens, component styles, Block style, window scale, draggable windows |

## Develop

```bash
pnpm install
pnpm dev          # Knop panels site: component catalog + theme studio
pnpm dev:kk       # classic Knopika playground: every kk component on every ground
pnpm typecheck
```

## Credits

Icons: [Iconoteka](https://iconoteka.com) by Oleg Turbaba, MIT License.
Departure Mono font (`src/fonts`): Helena Zhang, SIL Open Font License 1.1.
Panel kit interaction ideas: [DialKit](https://github.com/joshpuckett/dialkit) by Josh Puckett.
