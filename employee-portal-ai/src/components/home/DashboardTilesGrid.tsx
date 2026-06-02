import { useEffect, useState } from 'react'
import { DraggableDashboardTile } from './DraggableDashboardTile'
import { TileManagerModal } from './TileManagerModal'
import type { DashboardTileId } from '../../lib/dashboardTiles'
import { migrateTileId } from '../../lib/dashboardTiles'
import type { TileDragState } from '../../hooks/useDashboardTileOrder'
import type { DragEvent as ReactDragEvent } from 'react'
import { useTranslation } from '../../lib/i18n'

interface DashboardTilesGridProps {
  tileOrder: DashboardTileId[]
  hiddenTiles: DashboardTileId[]
  dragState: TileDragState
  onDragStart: (id: DashboardTileId, event: ReactDragEvent<HTMLDivElement>) => void
  onDragEnd: () => void
  onDragEnter: (id: DashboardTileId, event: ReactDragEvent<HTMLElement>) => void
  onDragOver: (event: ReactDragEvent<HTMLElement>) => void
  onDrop: (id: DashboardTileId, event: ReactDragEvent<HTMLElement>) => void
  onHideTile: (id: DashboardTileId) => void
  onShowTile: (id: DashboardTileId) => void
  onSaveLayout: () => void
  onResetLayout: () => void
  onSyncLayout: () => void
  renderTile: (id: DashboardTileId) => React.ReactNode
  getTileLabel: (id: DashboardTileId) => string
  getTileClassName: (id: DashboardTileId) => string
}

export function DashboardTilesGrid({
  tileOrder,
  hiddenTiles,
  dragState,
  onDragStart,
  onDragEnd,
  onDragEnter,
  onDragOver,
  onDrop,
  onHideTile,
  onShowTile,
  onSaveLayout,
  onResetLayout,
  onSyncLayout,
  renderTile,
  getTileLabel,
  getTileClassName,
}: DashboardTilesGridProps) {
  const { draggingId, overId } = dragState
  const { t } = useTranslation()
  const [managerOpen, setManagerOpen] = useState(false)

  useEffect(() => {
    onSyncLayout()
  }, [onSyncLayout])

  const hiddenSet = new Set(hiddenTiles.map((id) => migrateTileId(id)))
  const visibleOrder = tileOrder.filter((id) => !hiddenSet.has(migrateTileId(id)))

  return (
    <section className="home-tiles-section" aria-labelledby="tiles-section-heading">
      <div className="home-section-header">
        <div>
          <h2 id="tiles-section-heading">{t('home.yourDashboard')}</h2>
          <p className="home-section-sub">{t('home.dragTilesHint')}</p>
        </div>
        <div className="home-tiles-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm home-tiles-add"
            onClick={() => setManagerOpen(true)}
          >
            <span aria-hidden="true">＋</span>
            {t('home.manageWidgets')}
            {hiddenTiles.length > 0 && (
              <span className="home-tiles-add-badge">{hiddenTiles.length}</span>
            )}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSaveLayout}>
            {t('home.saveLayout')}
          </button>
          <button type="button" className="card-link home-tiles-reset" onClick={onResetLayout}>
            {t('home.resetLayout')}
          </button>
        </div>
      </div>

      {hiddenTiles.length > 0 && (
        <div className="home-tiles-hidden">
          <span className="home-tiles-hidden-label">{t('home.hiddenTiles')}</span>
          <ul className="home-tiles-hidden-list">
            {hiddenTiles.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="home-tiles-hidden-chip"
                  onClick={() => onShowTile(id)}
                  aria-label={t('home.showTile', { label: getTileLabel(id) })}
                >
                  <span aria-hidden="true">＋</span>
                  {getTileLabel(id)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="home-tiles-grid" aria-live="polite" aria-relevant="all">
        {visibleOrder.map((id) => (
          <DraggableDashboardTile
            key={id}
            id={id}
            label={getTileLabel(id)}
            className={getTileClassName(id)}
            isDragging={draggingId === migrateTileId(id)}
            isDropTarget={
              draggingId !== null && draggingId !== migrateTileId(id) && overId === migrateTileId(id)
            }
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragEnter={onDragEnter}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onHide={onHideTile}
          >
            {renderTile(id)}
          </DraggableDashboardTile>
        ))}
      </div>

      <TileManagerModal
        open={managerOpen}
        onClose={() => setManagerOpen(false)}
        tiles={tileOrder}
        hiddenTiles={hiddenTiles}
        onShow={onShowTile}
        onHide={onHideTile}
        getTileLabel={getTileLabel}
      />
    </section>
  )
}
