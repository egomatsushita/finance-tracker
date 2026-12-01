import { readFileSync } from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

// Guards against the FT-48 preview-card bug: a component setting a hardcoded
// background that never adapts to the surrounding .dark/.landing palette,
// silently escaping the contrast audit in contrast.test.ts (which only checks
// the *declared* tokens, not every place a color is used). Any new background
// must be a CSS custom property, defined in a token block and covered by
// contrast.test.ts — not a literal dropped into an arbitrary rule.

const TOKEN_BLOCK_SELECTORS = [':root', '.dark', '.landing', '.dark .landing']
const ALLOWED_NON_VAR_VALUES = new Set(['transparent', 'none', 'inherit', 'currentColor'])

function stripTokenBlocks(css: string): string {
  let result = css
  for (const selector of TOKEN_BLOCK_SELECTORS) {
    const escaped = selector.replace(/[.#]/g, '\\$&')
    result = result.replace(new RegExp(`${escaped}\\s*{[^}]*}`), '')
  }
  return result
}

function findHardcodedBackgrounds(css: string): string[] {
  const outsideTokenBlocks = stripTokenBlocks(css)
  const matches = [...outsideTokenBlocks.matchAll(/background(?:-color)?\s*:\s*([^;]+);/g)]
  return matches.map((m) => m[1].trim()).filter((value) => !value.startsWith('var(') && !ALLOWED_NON_VAR_VALUES.has(value))
}

const globalsCss = readFileSync(path.resolve(__dirname, '../app/globals.css'), 'utf-8')
const landingCss = readFileSync(path.resolve(__dirname, '../app/(marketing)/landing.css'), 'utf-8')

describe('CSS color-token discipline', () => {
  it('globals.css has no hardcoded background outside its token blocks (:root, .dark)', () => {
    expect(findHardcodedBackgrounds(globalsCss)).toEqual([])
  })

  it('landing.css has no hardcoded background outside its token blocks (.landing, .dark .landing)', () => {
    expect(findHardcodedBackgrounds(landingCss)).toEqual([])
  })
})
