import { useEffect, useRef } from 'react'
import { useTranslation } from '../../lib/i18n'
import { migrateTileId, type DashboardTileId } from '../../lib/dashboardTiles'

interface TileManagerModalProps {
  open: boolean
  onClose: () => void
  tiles: DashboardTileId[]
  hiddenTiles: DashboardTileId[]
  onShow: (id: DashboardTileId) => void
  onHide: (id: DashboardTileId) => void
  getTileLabel: (id: DashboardTileId) => string
}

export function TileManagerModal({
  open,
  onClose,
  tiles,
  hiddenTiles,
  onShow,
  onHide,
  getTileLabel,
}: TileManagerModalProps) {
  const { t } = useTranslation()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const hiddenSet = new Set(hiddenTiles.map((id) => migrateTileId(id)))
  const visibleCount = tiles.filter((id) => !hiddenSet.has(migrateTileId(id))).length

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="modal modal--tile-manager"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tile-manager-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tile-manager-header">
          <div>
            <p className="tile-manager-kicker">{t('home.widgetManagerKicker')}</p>
            <h2 id="tile-manager-title">{t('home.widgetManagerTitle')}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="tile-manager-close"
            onClick={onClose}
            aria-label={t('common.close')}
          >
            ✕
          </button>
        </div>

        <div className="tile-manager-body">
          <p className="tile-manager-sub">
            {t('home.widgetManagerSub')}
            <span className="tile-manager-count">
              {t('home.widgetVisibleCount', {
                shown: String(visibleCount),
                total: String(tiles.length),
              })}
            </span>
          </p>

          <ul className="tile-manager-list">
            {tiles.map((id) => {
              const visible = !hiddenSet.has(migrateTileId(id))
              const label = getTileLabel(id)
              return (
                <li key={id} className="tile-manager-item">
                  <span className="tile-manager-item-label">{label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={visible}
                    className={`tile-switch${visible ? ' tile-switch--on' : ''}`}
                    onClick={() => (visible ? onHide(id) : onShow(id))}
                    aria-label={t(visible ? 'home.widgetHide' : 'home.widgetShow', { label })}
                  >
                    <span className="tile-switch-track" aria-hidden="true">
                      <span className="tile-switch-knob" />
                    </span>
                    <span className="tile-switch-state" aria-hidden="true">
                      {visible ? t('home.widgetOn') : t('home.widgetOff')}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <footer className="tile-manager-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {t('common.done')}
          </button>
        </footer>
      </div>
    </div>
  )
}
