import { Icon } from './Icon'
import { useBoardStore } from '../store/useBoardStore'

type Props = {
  onCreate: () => void
  onCreateText: () => void
  onCheckUpdates?: () => void
}

export function TopBar({ onCreate, onCreateText, onCheckUpdates }: Props) {
  const searchQuery = useBoardStore((s) => s.searchQuery)
  const setSearchQuery = useBoardStore((s) => s.setSearchQuery)

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand-mark" aria-label="UniDB" title="UniDB">
          <Icon name="logo" size={20} />
        </div>
      </div>

      <div className="topbar-center">
        <div className="search">
          <Icon name="search" size={18} />
          <input
            type="text"
            placeholder="Поиск по названию, тегам или тексту..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Поиск"
          />
          {searchQuery ? (
            <button className="search-clear" onClick={() => setSearchQuery('')} aria-label="Очистить поиск" title="Очистить">
              ×
            </button>
          ) : (
            <span className="kbd">⌘K</span>
          )}
        </div>
      </div>

      <div className="topbar-right">
        {onCheckUpdates && (
          <button className="btn btn-ghost btn-icon floating-icon" title="Проверить обновления" aria-label="Проверить обновления" onClick={onCheckUpdates}>
            <Icon name="refresh" size={18} />
          </button>
        )}
        <button className="btn btn-ghost btn-icon floating-icon" title="Текст" aria-label="Добавить текст" onClick={onCreateText}>
          <Icon name="text" size={18} />
        </button>
        <button className="btn btn-primary" onClick={onCreate}>
          <Icon name="add" size={18} className="icon-invert" />
          Добавить
        </button>
      </div>
    </header>
  )
}
