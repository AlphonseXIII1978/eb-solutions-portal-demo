import type { DragEvent as ReactDragEvent } from 'react'
import type { DashboardTileId } from '../../lib/dashboardTiles'
import { useTranslation } from '../../lib/i18n'

interface DraggableDashboardTileProps {
  id: DashboardTileId
  label: string
  className?: string
  isDragging: boolean
  isDropTarget: boolean
  onDragStart: (id: DashboardTileId, event: ReactDragEvent<HTMLDivElement>) => void
  onDragEnd: () => void
  onDragEnter: (id: DashboardTileId, event: ReactDragEvent<HTMLElement>) => void
  onDragOver: (event: ReactDragEvent<HTMLElement>) => void
  onDrop: (id: DashboardTileId, event: ReactDragEvent<HTMLElement>) => void
  onHide: (id: DashboardTileId) => void
  children: React.ReactNode
}

export function DraggableDashboardTile({
  id,
  label,
  className = '',
  isDragging,
  isDropTarget,
  onDragStart,
  onDragEnd,
  onDragEnter,
  onDragOver,
  onDrop,
  onHide,
  children,
}: DraggableDashboardTileProps) {
  const { t } = useTranslation()

  return (
    <article
      className={`home-tile${className ? ` ${className}` : ''}${isDragging ? ' home-tile--dragging' : ''}${isDropTarget ? ' home-tile--drop-target' : ''}`}
      data-tile-id={id}
      onDragEnter={(event) => onDragEnter(id, event)}
      onDragOver={onDragOver}
      onDrop={(event) => onDrop(id, event)}
    >
      <div
        className="home-tile-drag-bar"
        draggable
        onDragStart={(event) => onDragStart(id, event)}
        onDragEnd={onDragEnd}
        aria-label={t('home.dragToReorder', { label })}
        title={t('home.dragToMove')}
        role="button"
        tabIndex={0}
      >
        <span className="home-tile-drag-grip" aria-hidden="true" />
        <span className="home-tile-drag-text">{t('home.dragToMove')}</span>
      </div>
      <button
        type="button"
        className="home-tile-hide"
        draggable={false}
        onDragStart={(event) => event.preventDefault()}
        onClick={(event) => {
          event.stopPropagation()
          onHide(id)
        }}
        aria-label={t('home.hideTile', { label })}
        title={t('home.hideTile', { label })}
      >
        <span aria-hidden="true">✕</span>
      </button>
      <div className="home-tile-inner">{children}</div>
    </article>
  )
}
