import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCloseOnDesktop, useEscapeToClose } from './hooks'

describe('useCloseOnDesktop', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubMatchMedia(initialMatches: boolean) {
    let changeHandler: ((e: MediaQueryListEvent) => void) | undefined
    const mql = {
      matches: initialMatches,
      addEventListener: vi.fn((_: string, handler: (e: MediaQueryListEvent) => void) => {
        changeHandler = handler
      }),
      removeEventListener: vi.fn(),
    }
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mql))
    return {
      mql,
      fireChange: (matches: boolean) => changeHandler?.({ matches } as MediaQueryListEvent),
    }
  }

  it('does not call onClose on mount when already narrower than the breakpoint', () => {
    stubMatchMedia(false)
    const onClose = vi.fn()
    renderHook(() => useCloseOnDesktop(onClose))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose on mount when already at/above the breakpoint', () => {
    stubMatchMedia(true)
    const onClose = vi.fn()
    renderHook(() => useCloseOnDesktop(onClose))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the viewport crosses into desktop width', () => {
    const { fireChange } = stubMatchMedia(false)
    const onClose = vi.fn()
    renderHook(() => useCloseOnDesktop(onClose))

    act(() => fireChange(true))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose when the change event still reports narrow', () => {
    const { fireChange } = stubMatchMedia(false)
    const onClose = vi.fn()
    renderHook(() => useCloseOnDesktop(onClose))

    act(() => fireChange(false))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('removes the listener on unmount', () => {
    const { mql } = stubMatchMedia(false)
    const { unmount } = renderHook(() => useCloseOnDesktop(vi.fn()))

    unmount()
    expect(mql.removeEventListener).toHaveBeenCalledTimes(1)
  })
})

describe('useEscapeToClose', () => {
  it('calls onClose when Escape is pressed while open', () => {
    const onClose = vi.fn()
    renderHook(() => useEscapeToClose(true, onClose))

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not listen when closed', () => {
    const onClose = vi.fn()
    renderHook(() => useEscapeToClose(false, onClose))

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('ignores other keys', () => {
    const onClose = vi.fn()
    renderHook(() => useEscapeToClose(true, onClose))

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(onClose).not.toHaveBeenCalled()
  })
})
