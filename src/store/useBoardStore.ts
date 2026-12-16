import { create } from 'zustand'
import { makeId } from '../lib/id'
import { DEFAULT_CARD_HEIGHT, DEFAULT_CARD_WIDTH, DEFAULT_TEXT_HEIGHT, DEFAULT_TEXT_WIDTH, DEFAULT_VIEWPORT, loadState, saveState } from '../lib/storage'
import type { ColorKey, PromptBoardState, PromptCard, ViewportState } from '../types'

type CardPatch = Partial<Pick<PromptCard, 'title' | 'body' | 'tags' | 'color' | 'x' | 'y' | 'width' | 'height'>>

type BoardStore = {
  cards: PromptCard[]
  viewport: ViewportState
  selectedCardId: string | null
  searchQuery: string
  hydrated: boolean

  hydrate: () => void
  persist: () => void

  setSearchQuery: (q: string) => void
  selectCard: (id: string | null) => void
  setViewport: (viewport: ViewportState) => void

  createCard: (position?: { x: number; y: number }) => string
  createTextCard: (position?: { x: number; y: number }) => string
  updateCard: (id: string, patch: CardPatch) => void
  moveCard: (id: string, x: number, y: number) => void
  resizeCard: (id: string, width: number, height: number) => void
  deleteCard: (id: string) => void
  duplicateCard: (id: string) => string | null

  replaceState: (state: PromptBoardState) => void
}

function nowIso() {
  return new Date().toISOString()
}

function clampZoom(z: number) {
  return Math.min(2, Math.max(0.2, z))
}

function makeCard(position?: { x: number; y: number }): PromptCard {
  const stamp = nowIso()
  return {
    id: makeId(),
    kind: 'prompt',
    title: 'Новый промпт',
    body: '',
    tags: [],
    color: 'gray',
    x: position?.x ?? 80,
    y: position?.y ?? 80,
    width: DEFAULT_CARD_WIDTH,
    height: DEFAULT_CARD_HEIGHT,
    createdAt: stamp,
    updatedAt: stamp,
  }
}

function makeTextCard(position?: { x: number; y: number }): PromptCard {
  const stamp = nowIso()
  return {
    id: makeId(),
    kind: 'text',
    title: '',
    body: 'Текст',
    tags: [],
    color: 'gray',
    x: position?.x ?? 80,
    y: position?.y ?? 80,
    width: DEFAULT_TEXT_WIDTH,
    height: DEFAULT_TEXT_HEIGHT,
    createdAt: stamp,
    updatedAt: stamp,
  }
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  cards: [],
  viewport: DEFAULT_VIEWPORT,
  selectedCardId: null,
  searchQuery: '',
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return
    const loaded = loadState()
    set({
      cards: loaded.cards,
      viewport: loaded.viewport,
      hydrated: true,
    })
  },

  persist: () => {
    const { cards, viewport } = get()
    saveState({ schemaVersion: 1, cards, viewport })
  },

  setSearchQuery: (q) => set({ searchQuery: q }),

  selectCard: (id) => set({ selectedCardId: id }),

  setViewport: (viewport) =>
    set({
      viewport: {
        x: viewport.x,
        y: viewport.y,
        zoom: clampZoom(viewport.zoom),
      },
    }),

  createCard: (position) => {
    const card = makeCard(position)
    set((s) => ({
      cards: [...s.cards, card],
      selectedCardId: card.id,
    }))
    get().persist()
    return card.id
  },

  createTextCard: (position) => {
    const card = makeTextCard(position)
    set((s) => ({
      cards: [...s.cards, card],
      selectedCardId: card.id,
    }))
    get().persist()
    return card.id
  },

  updateCard: (id, patch) => {
    set((s) => ({
      cards: s.cards.map((c) =>
        c.id === id ? { ...c, ...patch, updatedAt: nowIso() } : c,
      ),
    }))
    get().persist()
  },

  moveCard: (id, x, y) => {
    set((s) => ({
      cards: s.cards.map((c) => (c.id === id ? { ...c, x, y, updatedAt: nowIso() } : c)),
    }))
    get().persist()
  },

  resizeCard: (id, width, height) => {
    set((s) => ({
      cards: s.cards.map((c) =>
        c.id === id ? { ...c, width: Math.max(220, width), height: Math.max(120, height), updatedAt: nowIso() } : c,
      ),
    }))
    get().persist()
  },

  deleteCard: (id) => {
    set((s) => ({
      cards: s.cards.filter((c) => c.id !== id),
      selectedCardId: s.selectedCardId === id ? null : s.selectedCardId,
    }))
    get().persist()
  },

  duplicateCard: (id) => {
    const source = get().cards.find((c) => c.id === id)
    if (!source) return null
    const stamp = nowIso()
    const copy: PromptCard = {
      ...source,
      id: makeId(),
      title: source.title ? `${source.title} (копия)` : source.kind === 'text' ? '' : 'Новый промпт (копия)',
      x: source.x + 32,
      y: source.y + 32,
      createdAt: stamp,
      updatedAt: stamp,
    }
    set((s) => ({
      cards: [...s.cards, copy],
      selectedCardId: copy.id,
    }))
    get().persist()
    return copy.id
  },

  replaceState: (state) => {
    set({
      cards: state.cards,
      viewport: state.viewport ?? DEFAULT_VIEWPORT,
      selectedCardId: null,
      searchQuery: '',
    })
    get().persist()
  },
}))

export function getSelectedCard(state: BoardStore): PromptCard | null {
  if (!state.selectedCardId) return null
  return state.cards.find((c) => c.id === state.selectedCardId) ?? null
}

export function cardMatchesQuery(card: PromptCard, q: string): boolean {
  const query = q.trim().toLowerCase()
  if (!query) return true
  if (card.title.toLowerCase().includes(query)) return true
  if (card.body.toLowerCase().includes(query)) return true
  return card.tags.some((t) => t.toLowerCase().includes(query))
}
