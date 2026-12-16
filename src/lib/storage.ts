import { isColorKey } from './colors'
import type { PromptBoardState, PromptCard, ViewportState } from '../types'

const STORAGE_KEY = 'promptdb.board.v1'
const BACKUP_BAD_KEY = 'promptdb.board.bad'

export const DEFAULT_VIEWPORT: ViewportState = { x: 40, y: 40, zoom: 1 }
export const DEFAULT_CARD_WIDTH = 280
export const DEFAULT_CARD_HEIGHT = 180
export const DEFAULT_TEXT_WIDTH = 260
export const DEFAULT_TEXT_HEIGHT = 72

export function defaultState(): PromptBoardState {
  return { schemaVersion: 1, cards: [], viewport: DEFAULT_VIEWPORT }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function asNumber(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v.filter((x): x is string => typeof x === 'string').map((s) => s.trim()).filter(Boolean)
}

function normalizeCard(raw: unknown): PromptCard | null {
  if (!isRecord(raw)) return null
  const id = asString(raw.id).trim()
  if (!id) return null
  const now = new Date().toISOString()
  const color = isColorKey(raw.color) ? raw.color : 'gray'
  const kind = raw.kind === 'text' ? 'text' : 'prompt'
  const defaultWidth = kind === 'text' ? DEFAULT_TEXT_WIDTH : DEFAULT_CARD_WIDTH
  const defaultHeight = kind === 'text' ? DEFAULT_TEXT_HEIGHT : DEFAULT_CARD_HEIGHT
  return {
    id,
    kind,
    title: asString(raw.title),
    body: asString(raw.body),
    tags: asStringArray(raw.tags),
    color,
    x: asNumber(raw.x, 40),
    y: asNumber(raw.y, 40),
    width: Math.max(220, asNumber(raw.width, defaultWidth)),
    height: Math.max(120, asNumber(raw.height, defaultHeight)),
    createdAt: asString(raw.createdAt, now),
    updatedAt: asString(raw.updatedAt, asString(raw.createdAt, now)),
  }
}

function normalizeViewport(raw: unknown): ViewportState {
  if (!isRecord(raw)) return DEFAULT_VIEWPORT
  return {
    x: asNumber(raw.x, DEFAULT_VIEWPORT.x),
    y: asNumber(raw.y, DEFAULT_VIEWPORT.y),
    zoom: Math.min(2, Math.max(0.2, asNumber(raw.zoom, DEFAULT_VIEWPORT.zoom))),
  }
}

export function normalizeState(raw: unknown): PromptBoardState {
  if (!isRecord(raw)) return defaultState()
  const cardsRaw = Array.isArray(raw.cards) ? raw.cards : []
  const cards = cardsRaw.map(normalizeCard).filter((c): c is PromptCard => c !== null)
  return {
    schemaVersion: 1,
    cards,
    viewport: normalizeViewport(raw.viewport),
  }
}

export function loadState(): PromptBoardState {
  if (typeof window === 'undefined') return defaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    return normalizeState(parsed)
  } catch {
    try {
      const bad = window.localStorage.getItem(STORAGE_KEY)
      if (bad) window.localStorage.setItem(BACKUP_BAD_KEY, bad)
    } catch {
      // ignore backup errors
    }
    return defaultState()
  }
}

export function saveState(state: PromptBoardState): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function parseImportedState(text: string): PromptBoardState {
  const parsed = JSON.parse(text)
  const normalized = normalizeState(parsed)
  // Accept either our format or a raw cards array
  if (Array.isArray(parsed) && normalized.cards.length === 0) {
    const cards = parsed.map(normalizeCard).filter((c): c is PromptCard => c !== null)
    return { schemaVersion: 1, cards, viewport: DEFAULT_VIEWPORT }
  }
  if (!isRecord(parsed) || !Array.isArray(parsed.cards)) {
    throw new Error('Invalid file format')
  }
  return normalized
}
