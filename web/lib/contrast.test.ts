import { readFileSync } from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

const AA_TEXT = 4.5
const AA_UI = 3

function extractBlock(css: string, selector: string): string {
  const escaped = selector.replace(/[.#]/g, '\\$&')
  const match = css.match(new RegExp(`${escaped}\\s*{([^}]*)}`))
  if (!match) throw new Error(`block not found: ${selector}`)
  return match[1]
}

function extractVars(block: string): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const m of block.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)) {
    vars[m[1]] = m[2]
  }
  return vars
}

const globalsCss = readFileSync(path.resolve(__dirname, '../app/globals.css'), 'utf-8')
const landingCss = readFileSync(path.resolve(__dirname, '../app/(marketing)/landing.css'), 'utf-8')

const light = extractVars(extractBlock(globalsCss, ':root'))
const dark = extractVars(extractBlock(globalsCss, '.dark'))
const landing = extractVars(extractBlock(landingCss, '.landing'))
const landingDark = extractVars(extractBlock(landingCss, '.dark .landing'))

// :root's --brand-solid is a var() reference, not a hex literal, so the regex above misses it.
light['brand-solid'] ??= light.brand

const LANDING_DARK_BG = '#09090b'

// --muted-border is exempt from the 3:1 non-text check: every real usage is a
// decorative divider where background color or spacing already marks the boundary.

describe('app token contrast (light)', () => {
  it.each([
    ['ink on ground', 'ink', 'ground', AA_TEXT],
    ['ink on surface', 'ink', 'surface', AA_TEXT],
    ['muted-text on ground', 'muted-text', 'ground', AA_TEXT],
    ['muted-text on surface', 'muted-text', 'surface', AA_TEXT],
    ['income on ground', 'income', 'ground', AA_TEXT],
    ['income on surface', 'income', 'surface', AA_TEXT],
    ['expense on ground', 'expense', 'ground', AA_TEXT],
    ['expense on surface', 'expense', 'surface', AA_TEXT],
    ['brand on ground', 'brand', 'ground', AA_TEXT],
    ['brand on surface', 'brand', 'surface', AA_TEXT],
    ['focus-ring on ground', 'focus-ring', 'ground', AA_UI],
    ['focus-ring on surface', 'focus-ring', 'surface', AA_UI],
  ])('%s meets AA', (_label, fg, bg, min) => {
    expect(contrastRatio(light[fg], light[bg])).toBeGreaterThanOrEqual(min)
  })

  it('highlight meets AA as large-text KPI figure on surface and ground', () => {
    expect(contrastRatio(light.highlight, light.surface)).toBeGreaterThanOrEqual(AA_UI)
    expect(contrastRatio(light.highlight, light.ground)).toBeGreaterThanOrEqual(AA_UI)
  })

  it('white text on brand-solid (primary button) meets AA text contrast', () => {
    expect(contrastRatio('#ffffff', light['brand-solid'])).toBeGreaterThanOrEqual(AA_TEXT)
  })

  it('focus-ring meets AA against the landing page background (the global stylesheet reaches .landing too)', () => {
    expect(contrastRatio(light['focus-ring'], '#ffffff')).toBeGreaterThanOrEqual(AA_UI)
  })
})

describe('app token contrast (dark)', () => {
  it.each([
    ['ink on ground', 'ink', 'ground', AA_TEXT],
    ['ink on surface', 'ink', 'surface', AA_TEXT],
    ['muted-text on ground', 'muted-text', 'ground', AA_TEXT],
    ['muted-text on surface', 'muted-text', 'surface', AA_TEXT],
    ['income on ground', 'income', 'ground', AA_TEXT],
    ['income on surface', 'income', 'surface', AA_TEXT],
    ['expense on ground', 'expense', 'ground', AA_TEXT],
    ['expense on surface', 'expense', 'surface', AA_TEXT],
    ['brand on ground', 'brand', 'ground', AA_TEXT],
    ['brand on surface', 'brand', 'surface', AA_TEXT],
    ['focus-ring on ground', 'focus-ring', 'ground', AA_UI],
    ['focus-ring on surface', 'focus-ring', 'surface', AA_UI],
  ])('%s meets AA', (_label, fg, bg, min) => {
    expect(contrastRatio(dark[fg], dark[bg])).toBeGreaterThanOrEqual(min)
  })

  it('highlight meets AA as large-text KPI figure on surface and ground', () => {
    expect(contrastRatio(dark.highlight, dark.surface)).toBeGreaterThanOrEqual(AA_UI)
    expect(contrastRatio(dark.highlight, dark.ground)).toBeGreaterThanOrEqual(AA_UI)
  })

  it('white text on brand-solid (primary button) meets AA text contrast', () => {
    expect(contrastRatio('#ffffff', dark['brand-solid'])).toBeGreaterThanOrEqual(AA_TEXT)
  })
})

describe('landing token contrast (light)', () => {
  it.each([
    ['navy on white', 'navy', AA_TEXT],
    ['text-secondary on white', 'text-secondary', AA_TEXT],
    ['text-muted on white', 'text-muted', AA_TEXT],
    ['green on white', 'green', AA_TEXT],
    ['gold-text on white', 'gold-text', AA_TEXT],
    ['red on white', 'red', AA_TEXT],
  ])('%s meets AA', (_label, fg, min) => {
    expect(contrastRatio(landing[fg], '#ffffff')).toBeGreaterThanOrEqual(min)
  })

  it('text-subtle meets AA large-text threshold on white (used for sub-headings/captions)', () => {
    expect(contrastRatio(landing['text-subtle'], '#ffffff')).toBeGreaterThanOrEqual(AA_UI)
  })

  it('white text on green (primary CTA) meets AA text contrast', () => {
    expect(contrastRatio('#ffffff', landing.green)).toBeGreaterThanOrEqual(AA_TEXT)
  })
})

describe('landing token contrast (dark)', () => {
  it.each([
    ['navy on dark bg', 'navy', AA_TEXT],
    ['text-secondary on dark bg', 'text-secondary', AA_TEXT],
    ['text-muted on dark bg', 'text-muted', AA_TEXT],
    ['green on dark bg', 'green', AA_TEXT],
    ['gold-text on dark bg', 'gold-text', AA_TEXT],
    ['red on dark bg', 'red', AA_TEXT],
  ])('%s meets AA', (_label, fg, min) => {
    expect(contrastRatio(landingDark[fg], LANDING_DARK_BG)).toBeGreaterThanOrEqual(min)
  })

  it('text-subtle meets AA large-text threshold on dark bg', () => {
    expect(contrastRatio(landingDark['text-subtle'], LANDING_DARK_BG)).toBeGreaterThanOrEqual(AA_UI)
  })

  it('white text on green-solid (primary CTA) meets AA text contrast', () => {
    expect(contrastRatio('#ffffff', landingDark['green-solid'])).toBeGreaterThanOrEqual(AA_TEXT)
  })

  // The hero product-preview mockup (.previewCard) renders on its own --surface,
  // not directly on .landing's background — audit text against that surface too.
  it.each([
    ['navy on preview-card surface', 'navy', AA_TEXT],
    ['text-muted on preview-card surface', 'text-muted', AA_TEXT],
    ['gold-text on preview-card surface', 'gold-text', AA_TEXT],
    ['red on preview-card surface', 'red', AA_TEXT],
  ])('%s meets AA', (_label, fg, min) => {
    expect(contrastRatio(landingDark[fg], landingDark.surface)).toBeGreaterThanOrEqual(min)
  })

  it('text-subtle meets AA large-text threshold on preview-card surface', () => {
    expect(contrastRatio(landingDark['text-subtle'], landingDark.surface)).toBeGreaterThanOrEqual(AA_UI)
  })
})
