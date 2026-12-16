import { COLOR_PRESETS, type ColorKey } from '../types'

export function getColorValue(key: ColorKey): string {
  return COLOR_PRESETS.find((c) => c.key === key)?.value ?? COLOR_PRESETS[0].value
}

export function getColorLabel(key: ColorKey): string {
  return COLOR_PRESETS.find((c) => c.key === key)?.label ?? 'Цвет'
}

export function isColorKey(value: unknown): value is ColorKey {
  return typeof value === 'string' && COLOR_PRESETS.some((c) => c.key === value)
}
