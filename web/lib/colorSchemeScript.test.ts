import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { COLOR_SCHEME_STORAGE_KEY, colorSchemeScript } from './colorSchemeScript'

function stubMatchMedia(matches: boolean) {
  const mql = { matches }
  const matchMediaMock = vi.fn().mockReturnValue(mql)
  vi.stubGlobal('matchMedia', matchMediaMock)
  return matchMediaMock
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

  it('prefers a stored dark preference over a light OS setting', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark')
    stubMatchMedia(false)
    runScript()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('prefers a stored light preference over a dark OS setting', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'light')
    stubMatchMedia(true)
    runScript()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('does not register a listener for live OS changes', () => {
    const matchMediaMock = stubMatchMedia(false)
    runScript()
    expect(matchMediaMock).toHaveBeenCalledTimes(1)
  })
})
