import { useEffect, useMemo, useState } from 'react'
import { Icon } from './Icon'
import { COLOR_PRESETS } from '../types'
import { useBoardStore, getSelectedCard } from '../store/useBoardStore'
import { tagTone } from '../lib/tagColors'
import type { PromptCard } from '../types'

function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
  } catch {
    return iso.slice(0, 10)
  }
}

export function SidebarEditor() {
  const selectedCard = useBoardStore(getSelectedCard)
  const selectedCardId = useBoardStore((s) => s.selectedCardId)
  const selectCard = useBoardStore((s) => s.selectCard)
  const updateCard = useBoardStore((s) => s.updateCard)
  const deleteCard = useBoardStore((s) => s.deleteCard)
  const duplicateCard = useBoardStore((s) => s.duplicateCard)

  const [tagDraft, setTagDraft] = useState('')
  // Keep last visible card so content doesn't "snap" empty during close animation.
  const [renderedCard, setRenderedCard] = useState<PromptCard | null>(selectedCard)

  useEffect(() => {
    if (selectedCard) setRenderedCard(selectedCard)
  }, [selectedCard])

  const card = selectedCard ?? renderedCard
  const open = Boolean(selectedCardId && selectedCard)

  const words = useMemo(() => countWords(card?.body ?? ''), [card?.body])

  const commitTag = (raw: string) => {
    if (!card) return
    const parts = raw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
    if (parts.length === 0) return
    const existing = new Set(card.tags.map((t) => t.toLowerCase()))
    const next = [...card.tags]
    for (const part of parts) {
      const key = part.toLowerCase()
      if (existing.has(key)) continue
      existing.add(key)
      next.push(part)
    }
    updateCard(card.id, { tags: next })
    setTagDraft('')
  }

  const removeTag = (tag: string) => {
    if (!card) return
    updateCard(card.id, { tags: card.tags.filter((t) => t !== tag) })
  }

  const onTagKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (!card) return
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commitTag(tagDraft)
      return
    }
    if (e.key === 'Backspace' && !tagDraft && card.tags.length > 0) {
      removeTag(card.tags[card.tags.length - 1])
    }
  }

  const onDelete = () => {
    if (!card) return
    const ok = window.confirm('Удалить эту карточку?')
    if (ok) deleteCard(card.id)
  }

  const onDuplicate = () => {
    if (!card) return
    duplicateCard(card.id)
  }

  return (
    <aside className={['sidebar', open ? 'open' : ''].join(' ').trim()} aria-hidden={!open}>
      <div className="sidebar-surface">
        <button
          className="btn btn-ghost btn-icon sidebar-close"
          aria-label="Закрыть панель"
          title="Закрыть"
          onClick={() => selectCard(null)}
          tabIndex={open ? 0 : -1}
        >
          <Icon name="close" size={18} />
        </button>

        <div className="sidebar-body">
          {card ? (
            card.kind === 'text' ? (
              <>
                <div className="field">
                  <label className="field-label" htmlFor="card-body">Текст</label>
                  <textarea
                    id="card-body"
                    className="field-input field-textarea"
                    placeholder="Напишите текст..."
                    value={card.body}
                    onChange={(e) => updateCard(card.id, { body: e.target.value })}
                    tabIndex={open ? 0 : -1}
                  />
                  <div className="field-meta">
                    <span>{words} {words === 1 ? 'слово' : words >= 2 && words <= 4 ? 'слова' : 'слов'}</span>
                    <span />
                  </div>
                </div>

                <div className="divider" />

                <div className="field">
                  <span className="field-label">Действия</span>
                  <div className="quick-actions">
                    <button className="btn btn-secondary btn-small" onClick={onDuplicate} tabIndex={open ? 0 : -1}>
                      <Icon name="copy" size={16} />
                      Дублировать
                    </button>
                    <button className="btn btn-secondary btn-small btn-danger" onClick={onDelete} tabIndex={open ? 0 : -1}>
                      <Icon name="trash" size={16} />
                      Удалить
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="field">
                  <label className="field-label" htmlFor="card-title">Название</label>
                  <input
                    id="card-title"
                    className="field-input"
                    type="text"
                    placeholder="Например: Код-ревью на понятность"
                    value={card.title}
                    onChange={(e) => updateCard(card.id, { title: e.target.value })}
                    tabIndex={open ? 0 : -1}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="card-body">Текст</label>
                  <textarea
                    id="card-body"
                    className="field-input field-textarea"
                    placeholder="Напишите текст..."
                    value={card.body}
                    onChange={(e) => updateCard(card.id, { body: e.target.value })}
                    tabIndex={open ? 0 : -1}
                  />
                  <div className="field-meta">
                    <span>{words} {words === 1 ? 'слово' : words >= 2 && words <= 4 ? 'слова' : 'слов'}</span>
                    <span />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="card-tags">Теги</label>
                  <div className="tags-input">
                    {card.tags.map((tag) => {
                      const tone = tagTone(tag)
                      return (
                        <span
                          className="tag-chip"
                          key={tag}
                          style={{
                            backgroundColor: tone.bg,
                            color: tone.fg,
                            borderColor: tone.border,
                          }}
                        >
                          {tag}
                          <button className="tag-remove" aria-label={`Удалить тег ${tag}`} onClick={() => removeTag(tag)} tabIndex={open ? 0 : -1}>×</button>
                        </span>
                      )
                    })}
                    <input
                      id="card-tags"
                      className="tag-add"
                      type="text"
                      placeholder={card.tags.length ? 'Добавить тег...' : 'Например: код, маркетинг...'}
                      value={tagDraft}
                      onChange={(e) => setTagDraft(e.target.value)}
                      onKeyDown={onTagKeyDown}
                      onBlur={() => commitTag(tagDraft)}
                      tabIndex={open ? 0 : -1}
                    />
                  </div>
                </div>

                <div className="field">
                  <span className="field-label">Цвет</span>
                  <div className="color-swatches" role="radiogroup" aria-label="Цвет карточки">
                    {COLOR_PRESETS.map((c) => (
                      <button
                        key={c.key}
                        type="button"
                        role="radio"
                        aria-checked={card.color === c.key}
                        aria-label={c.label}
                        title={c.label}
                        className={['swatch', card.color === c.key ? 'selected' : ''].join(' ').trim()}
                        style={{ ['--sw' as string]: c.value }}
                        onClick={() => updateCard(card.id, { color: c.key })}
                        tabIndex={open ? 0 : -1}
                      />
                    ))}
                  </div>
                </div>

                <div className="divider" />

                <div className="field">
                  <span className="field-label">Действия</span>
                  <div className="quick-actions">
                    <button className="btn btn-secondary btn-small" onClick={onDuplicate} tabIndex={open ? 0 : -1}>
                      <Icon name="copy" size={16} />
                      Дублировать
                    </button>
                    <button className="btn btn-secondary btn-small btn-danger" onClick={onDelete} tabIndex={open ? 0 : -1}>
                      <Icon name="trash" size={16} />
                      Удалить
                    </button>
                  </div>
                </div>
              </>
            )
          ) : (
            <div className="sidebar-empty">
              <p style={{ margin: 0 }}>Выберите карточку на холсте, чтобы редактировать.</p>
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <span className="meta-muted">{card ? `Создано ${formatDate(card.createdAt)}` : ' '}</span>
          <span className="meta-muted" />
        </div>
      </div>
    </aside>
  )
}
