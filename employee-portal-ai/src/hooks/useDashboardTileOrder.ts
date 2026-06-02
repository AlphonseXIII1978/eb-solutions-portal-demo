import { useCallback, useRef, useState, type DragEvent as ReactDragEvent } from 'react'
import {
  loadTileOrder,
  migrateTileId,
  normalizeTileOrder,
  saveTileOrder,
  resetTileOrder,
  loadHiddenTiles,
  saveHiddenTiles,
  loadSavedLayout,
  saveSavedLayout,
  hasSavedLayout as hasSavedLayoutStored,
  type DashboardTileId,
} from '../lib/dashboardTiles'

export interface TileDragState {
  draggingId: DashboardTileId | null
  overId: DashboardTileId | null
}

const DND_MIME = 'application/x-eb-tile-id'

export function useDashboardTileOrder(defaultOrder: DashboardTileId[]) {
  const defaultOrderRef = useRef(defaultOrder)
  defaultOrderRef.current = defaultOrder

  const tileOrderRef = useRef<DashboardTileId[]>([])

  const [tileOrder, setTileOrder] = useState<DashboardTileId[]>(() => {
    const loaded = loadTileOrder(defaultOrder)
    tileOrderRef.current = loaded
    return loaded
  })

  const hiddenTilesRef = useRef<DashboardTileId[]>([])
  const [hiddenTiles, setHiddenTiles] = useState<DashboardTileId[]>(() => {
    const loaded = loadHiddenTiles(defaultOrder)
    hiddenTilesRef.current = loaded
    return loaded
  })

  const [hasSavedLayout, setHasSavedLayout] = useState<boolean>(() => hasSavedLayoutStored())

  const [dragState, setDragState] = useState<TileDragState>({
    draggingId: null,
    overId: null,
  })

  const draggingIdRef = useRef<DashboardTileId | null>(null)
  const overIdRef = useRef<DashboardTileId | null>(null)
  const dropHandledRef = useRef(false)

  const updateTileOrder = useCallback((next: DashboardTileId[]) => {
    tileOrderRef.current = next
    saveTileOrder(next)
    setTileOrder(next)
  }, [])

  const updateHiddenTiles = useCallback((next: DashboardTileId[]) => {
    hiddenTilesRef.current = next
    saveHiddenTiles(next)
    setHiddenTiles(next)
  }, [])

  const getSanitizedOrder = useCallback(() => {
    return normalizeTileOrder(
      tileOrderRef.current.map((id) => migrateTileId(id)),
      defaultOrderRef.current
    )
  }, [])

  const reorderTiles = useCallback(
    (rawActiveId: string, rawTargetId: string) => {
      const activeId = migrateTileId(rawActiveId)
      const targetId = migrateTileId(rawTargetId)
      if (activeId === targetId) return

      const items = getSanitizedOrder()
      const fromIndex = items.indexOf(activeId)
      const toIndex = items.indexOf(targetId)

      if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return

      const next = [...items]
      next.splice(fromIndex, 1)
      next.splice(toIndex, 0, activeId)
      updateTileOrder(next)
    },
    [getSanitizedOrder, updateTileOrder]
  )

  const handleDragStart = useCallback(
    (tileId: DashboardTileId, event: ReactDragEvent<HTMLDivElement>) => {
      const id = migrateTileId(tileId)
      dropHandledRef.current = false
      draggingIdRef.current = id
      overIdRef.current = null
      setDragState({ draggingId: id, overId: null })
      document.body.classList.add('home-tiles-dragging')

      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData(DND_MIME, id)
      event.dataTransfer.setData('text/plain', id)

      if (event.dataTransfer.setDragImage) {
        const tile = event.currentTarget.closest('[data-tile-id]') as HTMLElement | null
        if (tile) {
          event.dataTransfer.setDragImage(tile, tile.clientWidth / 2, 24)
        }
      }
    },
    []
  )

  const handleDragEnd = useCallback(() => {
    const sourceId = draggingIdRef.current
    const targetId = overIdRef.current

    if (!dropHandledRef.current && sourceId && targetId && sourceId !== targetId) {
      reorderTiles(sourceId, targetId)
    }

    dropHandledRef.current = false
    draggingIdRef.current = null
    overIdRef.current = null
    setDragState({ draggingId: null, overId: null })
    document.body.classList.remove('home-tiles-dragging')
  }, [reorderTiles])

  const handleDragEnter = useCallback((tileId: DashboardTileId, event: ReactDragEvent) => {
    event.preventDefault()
    const id = migrateTileId(tileId)
    const dragging = draggingIdRef.current
    if (dragging && dragging !== id) {
      overIdRef.current = id
      setDragState({ draggingId: dragging, overId: id })
    }
  }, [])

  const handleDragOver = useCallback((event: ReactDragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDrop = useCallback(
    (tileId: DashboardTileId, event: ReactDragEvent) => {
      event.preventDefault()
      event.stopPropagation()

      const sourceRaw =
        event.dataTransfer.getData(DND_MIME) ||
        event.dataTransfer.getData('text/plain') ||
        draggingIdRef.current ||
        ''

      const sourceId = migrateTileId(sourceRaw)
      const targetId = migrateTileId(tileId)

      if (sourceId && targetId && sourceId !== targetId) {
        dropHandledRef.current = true
        reorderTiles(sourceId, targetId)
      }

      draggingIdRef.current = null
      overIdRef.current = null
      setDragState({ draggingId: null, overId: null })
    },
    [reorderTiles]
  )

  const hideTile = useCallback(
    (tileId: DashboardTileId) => {
      const id = migrateTileId(tileId)
      if (hiddenTilesRef.current.includes(id)) return
      updateHiddenTiles([...hiddenTilesRef.current, id])
    },
    [updateHiddenTiles]
  )

  const showTile = useCallback(
    (tileId: DashboardTileId) => {
      const id = migrateTileId(tileId)
      if (!hiddenTilesRef.current.includes(id)) return
      updateHiddenTiles(hiddenTilesRef.current.filter((x) => x !== id))
    },
    [updateHiddenTiles]
  )

  /** Persist the current arrangement (order + hidden) as the reset baseline. */
  const saveLayout = useCallback(() => {
    saveSavedLayout({
      order: getSanitizedOrder(),
      hidden: [...hiddenTilesRef.current],
    })
    setHasSavedLayout(true)
  }, [getSanitizedOrder])

  /**
   * Reset to the user's saved layout if one exists; otherwise fall back to the
   * built-in default order with every tile visible.
   */
  const resetLayout = useCallback(() => {
    const saved = loadSavedLayout(defaultOrderRef.current)
    if (saved) {
      updateTileOrder(saved.order)
      updateHiddenTiles(saved.hidden)
      return
    }
    resetTileOrder()
    updateTileOrder([...defaultOrderRef.current])
    updateHiddenTiles([])
  }, [updateTileOrder, updateHiddenTiles])

  const syncWithDefaults = useCallback(() => {
    const next = getSanitizedOrder()
    if (next.join('|') !== tileOrderRef.current.join('|')) {
      updateTileOrder(next)
    }
  }, [getSanitizedOrder, updateTileOrder])

  return {
    tileOrder,
    hiddenTiles,
    hasSavedLayout,
    dragState,
    handleDragStart,
    handleDragEnd,
    handleDragEnter,
    handleDragOver,
    handleDrop,
    hideTile,
    showTile,
    saveLayout,
    resetLayout,
    syncWithDefaults,
  }
}
