import { useEffect } from 'react'

// Keep in sync with the nav-desktop custom variant in app/globals.css.
const DESKTOP_BREAKPOINT_QUERY = '(min-width: 1024px)'

// Pass a useState setter directly (e.g. `useCloseOnDesktop(setDrawerOpen)`) -
// its identity is stable across renders, so the effect subscribes once.
export function useCloseOnDesktop(setOpen: (open: boolean) => void) {
  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_BREAKPOINT_QUERY)
    const onChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) setOpen(false)
    }
    onChange(mql)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [setOpen])
}

export function useEscapeToClose(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])
}
