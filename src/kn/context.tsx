"use client"

import { createContext, useContext, useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { DEFAULT_THEME, patchTheme, themeToVars, type KnopTheme } from "./theme"

interface KnopCtx {
  theme: KnopTheme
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
  children,
  className = "",
  style,
  as: Tag = "div",
}: {
  theme: KnopTheme
  children: ReactNode
  className?: string
  style?: CSSProperties
  as?: "div" | "section" | "main" | "aside"
}) {
  const [scopeEl, setScopeEl] = useState<HTMLElement | null>(null)
  const value = useMemo(() => ({ theme, scopeEl }), [theme, scopeEl])
  const vars = themeToVars(theme) as CSSProperties
  return (
    <Ctx.Provider value={value}>
      <Tag ref={setScopeEl as never} className={`knop-scope ${className}`} style={{ ...vars, colorScheme: theme.mode, ...style }}>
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
