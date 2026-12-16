export const COLOR_PRESETS = [
  { key: 'blue', label: 'Синий', value: '#4A7DFF' },
  { key: 'green', label: 'Зелёный', value: '#2ECC71' },
  { key: 'orange', label: 'Оранжевый', value: '#FF8A2A' },
  { key: 'pink', label: 'Розовый', value: '#F05CA5' },
  { key: 'purple', label: 'Фиолетовый', value: '#8B5CF6' },
  { key: 'gray', label: 'Серый', value: '#8A8F98' },
] as const

export type ColorKey = (typeof COLOR_PRESETS)[number]['key']

export type CardKind = 'prompt' | 'text'

export type PromptCard = {
  id: string
  kind: CardKind
  title: string
  body: string
  tags: string[]
  color: ColorKey
  x: number
  y: number
  width: number
  height: number
  createdAt: string
  updatedAt: string
}

export type ViewportState = {
  x: number
  y: number
  zoom: number
}

export type PromptBoardState = {
  schemaVersion: 1
  cards: PromptCard[]
  viewport: ViewportState
}
