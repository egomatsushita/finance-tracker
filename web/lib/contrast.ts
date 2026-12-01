const MAX_8_BIT_CHANNEL = 255
const SRGB_LINEAR_THRESHOLD = 0.03928
const SRGB_LINEAR_DIVISOR = 12.92
const SRGB_GAMMA_OFFSET = 0.055
const SRGB_GAMMA_DIVISOR = 1.055
const SRGB_GAMMA_EXPONENT = 2.4

const LUMINANCE_WEIGHT_RED = 0.2126
const LUMINANCE_WEIGHT_GREEN = 0.7152
const LUMINANCE_WEIGHT_BLUE = 0.0722

const WCAG_CONTRAST_OFFSET = 0.05

function srgbChannelToLinear(channel: number): number {
  const c = channel / MAX_8_BIT_CHANNEL
  return c <= SRGB_LINEAR_THRESHOLD
    ? c / SRGB_LINEAR_DIVISOR
    : Math.pow((c + SRGB_GAMMA_OFFSET) / SRGB_GAMMA_DIVISOR, SRGB_GAMMA_EXPONENT)
}

export function relativeLuminance(hex: string): number {
  const normalized = hex.replace('#', '')
  const r = parseInt(normalized.slice(0, 2), 16)
  const g = parseInt(normalized.slice(2, 4), 16)
  const b = parseInt(normalized.slice(4, 6), 16)
  const [rl, gl, bl] = [r, g, b].map(srgbChannelToLinear)
  return LUMINANCE_WEIGHT_RED * rl + LUMINANCE_WEIGHT_GREEN * gl + LUMINANCE_WEIGHT_BLUE * bl
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA)
  const lumB = relativeLuminance(hexB)
  const lighter = Math.max(lumA, lumB)
  const darker = Math.min(lumA, lumB)
  return (lighter + WCAG_CONTRAST_OFFSET) / (darker + WCAG_CONTRAST_OFFSET)
}
