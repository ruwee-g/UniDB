import { memo } from 'react'
import { Handle, Position, NodeResizer, type NodeProps, type Node } from '@xyflow/react'
import { Icon } from './Icon'
import { getColorValue } from '../lib/colors'
import { tagTone } from '../lib/tagColors'
import { useBoardStore, cardMatchesQuery } from '../store/useBoardStore'

export type PromptNodeData = { cardId: string }
export type PromptNodeType = Node<PromptNodeData, 'prompt'>

function truncateTags(tags: string[], max = 3) {
  if (tags.length <= max) return { visible: tags, rest: 0 }
  return { visible: tags.slice(0, max), rest: tags.length - max }
}

function PromptNodeInner({ id, selected }: NodeProps<PromptNodeType>) {
  const card = useBoardStore((s) => s.cards.find((c) => c.id === id))
  const searchQuery = useBoardStore((s) => s.searchQuery)
  const deleteCard = useBoardStore((s) => s.deleteCard)

  if (!card) return null

  const match = cardMatchesQuery(card, searchQuery)
  const dimmed = searchQuery.trim().length > 0 && !match
  const tags = truncateTags(card.tags, 3)
  const title = card.title.trim() || (card.kind === 'text' ? 'Текст' : 'Без названия')
  const bodyText = card.body.trim()
  const displayText = bodyText || (card.kind === 'text' ? 'Текст' : 'Добавьте текст промпта…')
  const color = getColorValue(card.color)

  const onCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    const text = card.body.trim()
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // no-op for MVP
    }
  }

  const onDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    const ok = window.confirm('Удалить этот элемент?')
    if (ok) deleteCard(card.id)
  }

  if (card.kind === 'text') {
    return (
      <div
        className={[
          'text-node',
          selected ? 'selected' : '',
          dimmed ? 'dimmed' : '',
        ].join(' ').trim()}
        style={{ width: '100%', height: '100%' }}
      >
        <NodeResizer
          minWidth={120}
          minHeight={40}
          isVisible={!!selected}
          lineClassName="nodrag nopan resize-line"
          handleClassName="nodrag nopan resize-handle"
          handleStyle={{ width: 16, height: 16, background: 'transparent', border: 'none', opacity: 0 }}
          lineStyle={{ border: 'none', opacity: 0 }}
        />
        <div className="text-node-actions nodrag nopan">
          <button
            className="card-action-btn"
            aria-label="Копировать текст"
            title="Копировать текст"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onCopy}
          >
            <Icon name="copy" size={16} />
          </button>
          <button
            className="card-action-btn danger"
            aria-label="Удалить"
            title="Удалить"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onDelete}
          >
            <Icon name="trash" size={16} />
          </button>
        </div>
        <div className={['text-node-content', !bodyText ? 'placeholder' : ''].join(' ').trim()}>
          {displayText}
        </div>
        <div className="resize-grip-visual" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M10 2L2 10M10 6L6 10M10 9L9 10" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
    )
  }

  return (
    <div
      className={[
        'prompt-node',
        selected ? 'selected' : '',
        dimmed ? 'dimmed' : '',
      ].join(' ').trim()}
      style={{
        ['--card-color' as string]: color,
        width: '100%',
        height: '100%',
      }}
    >
      <NodeResizer
        minWidth={240}
        minHeight={150}
        isVisible={!!selected}
        lineClassName="nodrag nopan resize-line"
        handleClassName="nodrag nopan resize-handle"
        handleStyle={{ width: 16, height: 16, background: 'transparent', border: 'none', opacity: 0 }}
        lineStyle={{ border: 'none', opacity: 0 }}
      />
      <Handle type="target" position={Position.Top} style={{ opacity: 0, pointerEvents: 'none' }} />
      <div className="prompt-node-accent" />
      <div className="prompt-node-body">
        <div className="prompt-node-top">
          <h3 className={['prompt-node-title', !card.title.trim() ? 'placeholder' : ''].join(' ').trim()}>
            {title}
          </h3>
          <div className="card-actions nodrag nopan">
            <button
              className="card-action-btn"
              aria-label="Копировать текст"
              title="Копировать текст"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onCopy}
            >
              <Icon name="copy" size={16} />
            </button>
            <button
              className="card-action-btn danger"
              aria-label="Удалить карточку"
              title="Удалить"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onDelete}
            >
              <Icon name="trash" size={16} />
            </button>
          </div>
        </div>

        <p className={['prompt-node-preview', !bodyText ? 'placeholder' : ''].join(' ').trim()}>
          {displayText}
        </p>

        {tags.visible.length > 0 && (
          <div className="prompt-node-tags">
            {tags.visible.map((tag) => {
              const tone = tagTone(tag)
              return (
                <span
                  className="card-tag"
                  key={tag}
                  style={{
                    backgroundColor: tone.bg,
                    color: tone.fg,
                    borderColor: tone.border,
                  }}
                >
                  {tag}
                </span>
              )
            })}
            {tags.rest > 0 && <span className="card-tag more">+{tags.rest}</span>}
          </div>
        )}
      </div>
      <div className="resize-grip-visual" aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M10 2L2 10M10 6L6 10M10 9L9 10" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
    </div>
  )
}

export const PromptNode = memo(PromptNodeInner)
