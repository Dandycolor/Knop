"use client"

import { createContext, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { DEFAULT_THEME, ensureFont, patchTheme, themeToVars, type KnopTheme } from "./theme"

interface KnopCtx {
  theme: KnopTheme
  /** background colour the panels float over (see PaletteContext) */
  ground?: string
  /** Element carrying the theme CSS vars — popovers portal into it. */
  scopeEl: HTMLElement | null
}

const Ctx = createContext<KnopCtx>({ theme: DEFAULT_THEME, scopeEl: null })

/** Current theme. Works without a provider (falls back to the default theme). */
export function useKnopTheme(): KnopCtx {
  return useContext(Ctx)
}

/** Controlled scope: puts the theme's --kn-* vars on a wrapper element.
 *  Everything inside (and every popover opened from inside) uses that theme. */
export function KnopScope({
  theme,
  ground,
  children,
  className = "",
  style,
  as: Tag = "div",
}: {
  theme: KnopTheme
  /** Background colour behind the panels: enables Follow background and transparency-aware contrast */
  ground?: string
  children: ReactNode
  className?: string
  style?: CSSProperties
  as?: "div" | "section" | "main" | "aside"
}) {
  const [scopeEl, setScopeEl] = useState<HTMLElement | null>(null)
  const value = useMemo(() => ({ theme, scopeEl, ground }), [theme, scopeEl, ground])
  const vars = themeToVars(theme, { ground }) as CSSProperties
  useEffect(() => ensureFont(theme.font), [theme.font])
  return (
    <Ctx.Provider value={value}>
      <Tag ref={setScopeEl as never} className={`knop-scope ${className}`} style={{ ...vars, colorScheme: theme.mode === "auto" ? "normal" : theme.mode, ...style }}>
        {children}
      </Tag>
    </Ctx.Provider>
  )
}

/** Uncontrolled helper: holds the theme in state and hands `patch` to children via render prop. */
export function useKnopThemeState(initial: KnopTheme = DEFAULT_THEME) {
  const [theme, setTheme] = useState(initial)
  return {
    theme,
    setTheme,
    patch: (p: Partial<KnopTheme>) => setTheme((t) => patchTheme(t, p)),
    reset: () => setTheme(initial),
  }
}
