/* Small stroke glyphs used inside the panel kit (12–14px). For product icons use knop/icons (Iconoteka). */

const s = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const

export const I = {
  close: (
    <svg width="12" height="12" viewBox="0 0 12 12" {...s} strokeWidth="1.6">
      <path d="M2 2l8 8M10 2l-8 8" />
    </svg>
  ),
  reset: (
    <svg width="12" height="12" viewBox="0 0 12 12" {...s} strokeWidth="1.5">
      <path d="M2 6a4 4 0 1 0 1.2-2.8M2 1v2.4h2.4" />
    </svg>
  ),
  chevronDown: (
    <svg width="12" height="12" viewBox="0 0 12 12" {...s} strokeWidth="1.6">
      <path d="M2.5 4.5L6 8l3.5-3.5" />
    </svg>
  ),
  chevronRight: (
    <svg width="10" height="10" viewBox="0 0 10 10" {...s} strokeWidth="1.6">
      <path d="M3.5 1.5L7 5 3.5 8.5" />
    </svg>
  ),
  caret: (
    <svg width="10" height="10" viewBox="0 0 10 10" {...s} strokeWidth="1.5">
      <path d="M2 3.5L5 6.5 8 3.5" />
    </svg>
  ),
  check: (
    <svg width="11" height="11" viewBox="0 0 12 12" {...s} strokeWidth="1.8">
      <path d="M2 6.5L4.8 9 10 3" />
    </svg>
  ),
  plus: (
    <svg width="12" height="12" viewBox="0 0 12 12" {...s} strokeWidth="1.6">
      <path d="M6 2v8M2 6h8" />
    </svg>
  ),
  minus: (
    <svg width="12" height="12" viewBox="0 0 12 12" {...s} strokeWidth="1.6">
      <path d="M2 6h8" />
    </svg>
  ),
  trash: (
    <svg width="13" height="13" viewBox="0 0 13 13" {...s} strokeWidth="1.3">
      <path d="M2 3.5h9M5 3V2h3v1.5M3.5 3.5l.5 7h5l.5-7" />
    </svg>
  ),
  copy: (
    <svg width="13" height="13" viewBox="0 0 13 13" {...s} strokeWidth="1.3">
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <path d="M9 4V2.5A.5.5 0 0 0 8.5 2h-6a.5.5 0 0 0-.5.5v6a.5.5 0 0 0 .5.5H4" />
    </svg>
  ),
  pen: (
    <svg width="13" height="13" viewBox="0 0 13 13" {...s} strokeWidth="1.3">
      <path d="M8.5 2.5l2 2L4.5 10.5H2.5v-2z" />
    </svg>
  ),
  upload: (
    <svg width="13" height="13" viewBox="0 0 13 13" {...s} strokeWidth="1.3">
      <path d="M6.5 9V2M3.8 4.6 6.5 2l2.7 2.6M2 9.5v1.5h9V9.5" />
    </svg>
  ),
  play: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <path d="M3 2.2v7.6a.5.5 0 0 0 .76.43l6.1-3.8a.5.5 0 0 0 0-.86l-6.1-3.8A.5.5 0 0 0 3 2.2z" />
    </svg>
  ),
  grip: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <circle cx="4" cy="3" r="1" /><circle cx="8" cy="3" r="1" /><circle cx="4" cy="6" r="1" /><circle cx="8" cy="6" r="1" /><circle cx="4" cy="9" r="1" /><circle cx="8" cy="9" r="1" />
    </svg>
  ),
  sliders: (
    <svg width="14" height="14" viewBox="0 0 14 14" {...s} strokeWidth="1.4">
      <path d="M2 4h6M11 4h1M2 10h1M6 10h6" />
      <circle cx="9.5" cy="4" r="1.5" /><circle cx="4.5" cy="10" r="1.5" />
    </svg>
  ),
}
