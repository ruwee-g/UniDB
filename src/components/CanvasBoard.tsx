import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  useNodesState,
  type Node,
  type NodeChange,
  type OnMoveEnd,
  type ReactFlowInstance,
} from '@xyflow/react'
import { PromptNode, type PromptNodeType } from './PromptNode'
import { useBoardStore, cardMatchesQuery } from '../store/useBoardStore'

const nodeTypes = { prompt: PromptNode }

export function CanvasBoard() {
  const cards = useBoardStore((s) => s.cards)
  const selectedCardId = useBoardStore((s) => s.selectedCardId)
  const selectCard = useBoardStore((s) => s.selectCard)
  const moveCard = useBoardStore((s) => s.moveCard)
  const resizeCard = useBoardStore((s) => s.resizeCard)
  const viewport = useBoardStore((s) => s.viewport)
  const setViewport = useBoardStore((s) => s.setViewport)
  const searchQuery = useBoardStore((s) => s.searchQuery)

  const rfRef = useRef<ReactFlowInstance<PromptNodeType> | null>(null)

  const nodesFromStore: PromptNodeType[] = useMemo(
    () =>
      cards.map((c) => ({
        id: c.id,
        type: 'prompt' as const,
        position: { x: c.x, y: c.y },
        data: { cardId: c.id },
        selected: c.id === selectedCardId,
        draggable: true,
        style: { width: c.width, height: c.height },
      })),
    [cards, selectedCardId],
  )

  const [nodes, setNodes, onNodesChangeBase] = useNodesState<PromptNodeType>(nodesFromStore)

  useEffect(() => {
    setNodes((current) => {
      const currentById = new Map(current.map((n) => [n.id, n]))
      return nodesFromStore.map((n) => {
        const existing = currentById.get(n.id)
        if (existing && (existing.dragging || existing.resizing)) {
          return {
            ...n,
            position: existing.position,
            style: existing.style,
            width: existing.width,
            height: existing.height,
            dragging: existing.dragging,
            resizing: existing.resizing,
          }
        }
        return n
      })
    })
  }, [nodesFromStore, setNodes])

  const onNodesChange = useCallback(
    (changes: NodeChange<PromptNodeType>[]) => {
      onNodesChangeBase(changes)
      for (const change of changes) {
        if (change.type === 'position' && change.dragging === false && change.position) {
          moveCard(change.id, change.position.x, change.position.y)
        }
        if (change.type === 'dimensions' && change.resizing === false && change.dimensions) {
          resizeCard(change.id, change.dimensions.width, change.dimensions.height)
        }
      }
    },
    [onNodesChangeBase, moveCard, resizeCard],
  )

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectCard(node.id)
    },
    [selectCard],
  )

  const onPaneClick = useCallback(() => {
    selectCard(null)
  }, [selectCard])

  const onMoveEnd: OnMoveEnd = useCallback(
    (_event, vp) => {
      setViewport({ x: vp.x, y: vp.y, zoom: vp.zoom })
    },
    [setViewport],
  )

  const onInit = useCallback((instance: ReactFlowInstance<PromptNodeType>) => {
    rfRef.current = instance
  }, [])

  // Increase pinch-zoom sensitivity on trackpad (browser delivers ctrl+wheel for pinch).
  useEffect(() => {
    const el = document.querySelector('.canvas-wrap') as HTMLElement | null
    if (!el) return
    const handler = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      // Let React Flow handle it, but amplify by dispatching a stronger synthetic wheel is not safe.
      // Instead we manually zoom the viewport for pinch gestures.
      e.preventDefault()
      e.stopPropagation()
      const instance = rfRef.current
      if (!instance) return
      const { x, y, zoom } = instance.getViewport()
      const factor = Math.exp(-e.deltaY * 0.02) // higher = more sensitive
      const nextZoom = Math.min(2, Math.max(0.2, zoom * factor))
      const rect = el.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      // zoom towards pointer
      const nextX = cx - ((cx - x) * nextZoom) / zoom
      const nextY = cy - ((cy - y) * nextZoom) / zoom
      instance.setViewport({ x: nextX, y: nextY, zoom: nextZoom }, { duration: 0 })
      setViewport({ x: nextX, y: nextY, zoom: nextZoom })
    }
    el.addEventListener('wheel', handler, { passive: false, capture: true })
    return () => el.removeEventListener('wheel', handler as EventListener, true)
  }, [setViewport])

  const visibleCount = useMemo(() => {
    if (!searchQuery.trim()) return cards.length
    return cards.filter((c) => cardMatchesQuery(c, searchQuery)).length
  }, [cards, searchQuery])

  return (
    <main className="canvas-area">
      <div className="canvas-wrap">
        {cards.length === 0 && (
          <div className="canvas-empty">
            <p className="canvas-empty-title">Пока нет карточек</p>
            <p className="canvas-empty-text">Нажмите «Добавить», чтобы создать первую карточку.</p>
          </div>
        )}
        {searchQuery.trim() && cards.length > 0 && (
          <div className="canvas-search-indicator">
            {visibleCount} из {cards.length}
          </div>
        )}
        <ReactFlow
          nodes={nodes}
          edges={[]}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onMoveEnd={onMoveEnd}
          onInit={onInit}
          defaultViewport={viewport}
          minZoom={0.2}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          fitView={false}
          panOnScroll
          panOnScrollSpeed={1.6}
          zoomOnPinch={false}
          selectionOnDrag={false}
          panOnDrag
          zoomOnDoubleClick={false}
        >
          <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color="#CFCFCA" />
        </ReactFlow>
      </div>
    </main>
  )
}
