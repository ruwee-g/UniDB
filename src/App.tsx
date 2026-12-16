import { useEffect, useCallback } from 'react'
import { TopBar } from './components/TopBar'
import { CanvasBoard } from './components/CanvasBoard'
import { SidebarEditor } from './components/SidebarEditor'
import { useBoardStore } from './store/useBoardStore'
import { checkForAppUpdates } from './lib/updater'

function getCreatePosition() {
  const { viewport } = useBoardStore.getState()
  const zoom = viewport.zoom || 1
  // Place near the visible center-left of the canvas (leaving room for floating sidebar).
  const x = (-viewport.x + 360) / zoom
  const y = (-viewport.y + 160) / zoom
  const jitter = Math.floor(Math.random() * 28)
  return { x: x + jitter, y: y + jitter }
}

export default function App() {
  const hydrate = useBoardStore((s) => s.hydrate)
  const createCard = useBoardStore((s) => s.createCard)
  const createTextCard = useBoardStore((s) => s.createTextCard)
  const selectedCardId = useBoardStore((s) => s.selectedCardId)
  const selectCard = useBoardStore((s) => s.selectCard)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  // Silent auto-update check in packaged Tauri app
  useEffect(() => {
    void checkForAppUpdates(true)
  }, [])

  const handleCreate = useCallback(() => {
    createCard(getCreatePosition())
  }, [createCard])

  const handleCreateText = useCallback(() => {
    createTextCard(getCreatePosition())
  }, [createTextCard])

  const handleCheckUpdates = useCallback(() => {
    void checkForAppUpdates(false)
  }, [])

  // Keyboard shortcuts (lightweight MVP)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName?.toLowerCase()
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        target?.isContentEditable

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        const el = document.querySelector<HTMLInputElement>('.search input')
        el?.focus()
        return
      }

      if (isTyping) return

      if (e.key === 'Escape') {
        if (selectedCardId) selectCard(null)
      }

      if ((e.key === 'n' || e.key === 'N') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        handleCreate()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedCardId, selectCard, handleCreate])

  return (
    <div className="app">
      <TopBar onCreate={handleCreate} onCreateText={handleCreateText} onCheckUpdates={handleCheckUpdates} />
      <div className="workspace">
        <CanvasBoard />
        <SidebarEditor />
      </div>
    </div>
  )
}
