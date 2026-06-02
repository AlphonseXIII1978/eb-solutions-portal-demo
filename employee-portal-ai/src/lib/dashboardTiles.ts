import type { getServiceRecommendations } from './data'

export type DashboardTileId = string

const STORAGE_KEY = 'eb-portal-dashboard-tile-order-v5'
const HIDDEN_KEY = 'eb-portal-dashboard-hidden-tiles-v1'
const SAVED_LAYOUT_KEY = 'eb-portal-dashboard-saved-layout-v1'

/** A user-saved snapshot of the dashboard: tile order + which tiles are hidden. */
export interface SavedLayout {
  order: DashboardTileId[]
  hidden: DashboardTileId[]
}

/** Legacy id migration — older builds used bare "utilization" which could desync. */
const LEGACY_ID_MAP: Record<string, DashboardTileId> = {
  utilization: 'tile-benefits-utilization',
  'tile-benefits-utilization': 'tile-benefits-utilization',
}

export function migrateTileId(id: string): DashboardTileId {
  return LEGACY_ID_MAP[id] ?? id
}

export function recommendationTileId(
  rec: ReturnType<typeof getServiceRecommendations>[number]
): DashboardTileId {
  if (rec.serviceId) return `rec-${rec.serviceId}`
  return `rec-${rec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

export function getDefaultTileOrder(
  recommendations: ReturnType<typeof getServiceRecommendations>,
  includeTopUp: boolean
): DashboardTileId[] {
  const ids: DashboardTileId[] = [
    ...recommendations.map(recommendationTileId),
    'medical-certificate',
    'health-simulator',
    'tile-benefits-utilization',
    'important-dates',
    'activity',
    'member-services',
    'tile-advisor',
    'tile-book-consultation',
    'tile-profile',
    'tile-family',
    'coverage',
  ]
  if (includeTopUp) ids.push('topup')
  ids.push('quick-actions')
  return ids
}

/** Merge saved/custom order with the current set of tiles — no duplicates, no stale ids. */
export function normalizeTileOrder(
  order: DashboardTileId[],
  defaultOrder: DashboardTileId[]
): DashboardTileId[] {
  const known = new Set(defaultOrder)
  const seen = new Set<DashboardTileId>()
  const normalized: DashboardTileId[] = []

  for (const id of order) {
    const migrated = migrateTileId(id)
    if (known.has(migrated) && !seen.has(migrated)) {
      normalized.push(migrated)
      seen.add(migrated)
    }
  }
  for (const id of defaultOrder) {
    if (!seen.has(id)) {
      normalized.push(id)
      seen.add(id)
    }
  }
  return normalized
}

export function loadTileOrder(defaultOrder: DashboardTileId[]): DashboardTileId[] {
  try {
    for (const key of [
      STORAGE_KEY,
      'eb-portal-dashboard-tile-order-v4',
      'eb-portal-dashboard-tile-order-v2',
      'eb-portal-dashboard-tile-order',
    ]) {
      const raw = localStorage.getItem(key)
      if (!raw) continue
      const saved = JSON.parse(raw) as DashboardTileId[]
      if (!Array.isArray(saved)) continue
      const migrated = normalizeTileOrder(
        saved.map((id) => migrateTileId(String(id))),
        defaultOrder
      )
      saveTileOrder(migrated)
      return migrated
    }
    return defaultOrder
  } catch {
    return defaultOrder
  }
}

export function saveTileOrder(order: DashboardTileId[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order))
  } catch {
    /* ignore quota errors */
  }
}

export function resetTileOrder(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('eb-portal-dashboard-tile-order-v4')
    localStorage.removeItem('eb-portal-dashboard-tile-order-v2')
    localStorage.removeItem('eb-portal-dashboard-tile-order')
  } catch {
    /* ignore */
  }
}

export function tileOrderKey(order: DashboardTileId[]): string {
  return order.join('\u0001')
}

/** Keep only known tile ids (migrated, de-duplicated) for the hidden set. */
function sanitizeHidden(
  ids: unknown,
  defaultOrder: DashboardTileId[]
): DashboardTileId[] {
  if (!Array.isArray(ids)) return []
  const known = new Set(defaultOrder)
  const seen = new Set<DashboardTileId>()
  const result: DashboardTileId[] = []
  for (const raw of ids) {
    const id = migrateTileId(String(raw))
    if (known.has(id) && !seen.has(id)) {
      result.push(id)
      seen.add(id)
    }
  }
  return result
}

export function loadHiddenTiles(defaultOrder: DashboardTileId[]): DashboardTileId[] {
  try {
    const raw = localStorage.getItem(HIDDEN_KEY)
    if (!raw) return []
    return sanitizeHidden(JSON.parse(raw), defaultOrder)
  } catch {
    return []
  }
}

export function saveHiddenTiles(hidden: DashboardTileId[]): void {
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(hidden))
  } catch {
    /* ignore quota errors */
  }
}

export function loadSavedLayout(defaultOrder: DashboardTileId[]): SavedLayout | null {
  try {
    const raw = localStorage.getItem(SAVED_LAYOUT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SavedLayout>
    if (!parsed || !Array.isArray(parsed.order)) return null
    const order = normalizeTileOrder(
      parsed.order.map((id) => migrateTileId(String(id))),
      defaultOrder
    )
    return { order, hidden: sanitizeHidden(parsed.hidden, defaultOrder) }
  } catch {
    return null
  }
}

export function saveSavedLayout(layout: SavedLayout): void {
  try {
    localStorage.setItem(SAVED_LAYOUT_KEY, JSON.stringify(layout))
  } catch {
    /* ignore quota errors */
  }
}

export function hasSavedLayout(): boolean {
  try {
    return localStorage.getItem(SAVED_LAYOUT_KEY) != null
  } catch {
    return false
  }
}
