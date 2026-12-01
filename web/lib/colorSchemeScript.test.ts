import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { COLOR_SCHEME_STORAGE_KEY, colorSchemeScript } from './colorSchemeScript'

type MediaQueryListener = (event: { matches: boolean }) => void

function stubMatchMedia(initialMatches: boolean) {
  let listener: MediaQueryListener | null = null
  const mql = {
    matches: initialMatches,
    addEventListener: (_: string, cb: MediaQueryListener) => {
      listener = cb
    },
    removeEventListener: () => {
      listener = null
    },
  }
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mql))
  return {
    mql,
    fireChange: (matches: boolean) => {
      mql.matches = matches
      listener?.({ matches })
    },
  }
}

function runScript() {
  new Function(colorSchemeScript)()
}

describe('colorSchemeScript', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = ''
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('applies dark from OS preference when no stored preference exists', () => {
    stubMatchMedia(true)
    runScript()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('applies light from OS preference when no stored preference exists', () => {
    stubMatchMedia(false)
    runScript()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.style.colorScheme).toBe('light')
  })

  it('prefers a stored dark preference over a light OS setting, and stops listening for OS changes', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark')
    const { mql } = stubMatchMedia(false)
    const addSpy = vi.spyOn(mql, 'addEventListener')
    runScript()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(addSpy).not.toHaveBeenCalled()
  })

  it('prefers a stored light preference over a dark OS setting', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'light')
    stubMatchMedia(true)
    runScript()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('keeps following live OS changes when there is no stored preference', () => {
    const { fireChange } = stubMatchMedia(false)
    runScript()
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    fireChange(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
