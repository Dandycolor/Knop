# Knop


> Package name: `knop` (the design system itself is still called Knopika).
Sava's UI design system: tokens, a theme engine that derives every colour from one background,
React components, an icon set, UI sounds and draggable windows. Used by [Pólya](https://github.com/Dandycolor/Polya)
and meant for every other tool.

## Use in a project

```bash
pnpm add github:Dandycolor/Knop#v1.0.0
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

## Modules

| import | what |
| --- | --- |
| `knop/kk` | `Icon`, `Shape`, `IconButton`, `Range`, `Field`, `Switch`, `SwitchRow`, `ColorField`, `Segmented`, `PanelHead`, `Caption`, `Tile`, `IconWeightContext` |
| `knop/theme` | `THEME_DEFAULT`, `GROUND_DEFAULT`, `GROUNDS`, `groundTokens`, `themeVars`, `sizeVars`, tuner rows, fonts, `exportCss` / `exportJson` |
| `knop/icons` | `ICONS`, `IX` (Iconoteka weights), `SHAPES`, `WEIGHTS` |
| `knop/sounds` | `UISound`, `installUISounds`, `setSoundEnabled` |
| `knop/drag` | `usePanelDrag` — windows that drag off their dock and snap back |
| `knop/knopika.css` | tokens, component styles, Block style, window scale, draggable windows |

## Develop

```bash
pnpm install
pnpm dev          # playground: every component on every ground, live theme engine
pnpm typecheck
```

## Credits

Icons: [Iconoteka](https://iconoteka.com) by Oleg Turbaba, MIT License.
