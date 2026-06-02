import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from '../../lib/i18n'
import { usePortal } from '../../context/PortalContext'
import {
  HEALTH_SCENARIOS,
  SCENARIO_CATEGORY_ORDER,
  computeBreakdown,
  formatEuro,
  scenarioFrenchNote,
  scenarioName,
  scenarioPublicRateNote,
  scenarioSummary,
  type HealthScenario,
  type HealthScenarioCategory,
} from '../../lib/healthSimulator'

interface HealthSimulatorModalProps {
  open: boolean
  onClose: () => void
  initialScenarioId?: string
}

const CATEGORY_LABEL_KEYS: Record<HealthScenarioCategory, string> = {
  everyday: 'healthSim.catEveryday',
  specialist: 'healthSim.catSpecialist',
  mentalHealth: 'healthSim.catMentalHealth',
  dental: 'healthSim.catDental',
  optical: 'healthSim.catOptical',
  maternity: 'healthSim.catMaternity',
  hospital: 'healthSim.catHospital',
  chronic: 'healthSim.catChronic',
}

export function HealthSimulatorModal({ open, onClose, initialScenarioId }: HealthSimulatorModalProps) {
  const { t } = useTranslation()
  const { locale } = usePortal()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [scenarioId, setScenarioId] = useState(initialScenarioId ?? HEALTH_SCENARIOS[0].id)

  useEffect(() => {
    if (open) {
      if (initialScenarioId) setScenarioId(initialScenarioId)
      closeRef.current?.focus()
    }
  }, [open, initialScenarioId])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const grouped = useMemo(() => {
    const map = new Map<HealthScenarioCategory, HealthScenario[]>()
    for (const cat of SCENARIO_CATEGORY_ORDER) map.set(cat, [])
    for (const s of HEALTH_SCENARIOS) map.get(s.category)?.push(s)
    return SCENARIO_CATEGORY_ORDER.map((cat) => ({ cat, items: map.get(cat) ?? [] })).filter(
      (g) => g.items.length > 0
    )
  }, [])

  const scenario = useMemo(
    () => HEALTH_SCENARIOS.find((s) => s.id === scenarioId) ?? HEALTH_SCENARIOS[0],
    [scenarioId]
  )

  const breakdown = useMemo(() => computeBreakdown(scenario), [scenario])

  if (!open) return null

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="modal modal--health-sim"
        role="dialog"
        aria-modal="true"
        aria-labelledby="health-sim-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hsim-header">
          <div className="hsim-header-brand">
            <span className="hsim-header-icon" aria-hidden="true">🧮</span>
            <div>
              <p className="hsim-header-kicker">{t('healthSim.kicker')}</p>
              <h2 id="health-sim-title">{t('healthSim.title')}</h2>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="hsim-close"
            onClick={onClose}
            aria-label={t('common.close')}
          >
            ✕
          </button>
        </div>

        <div className="hsim-body">
          <p className="hsim-intro">{t('healthSim.intro')}</p>

          <label className="hsim-field">
            <span className="hsim-field-label">{t('healthSim.chooseScenario')}</span>
            <select
              className="hsim-select"
              value={scenarioId}
              onChange={(e) => setScenarioId(e.target.value)}
            >
              {grouped.map(({ cat, items }) => (
                <optgroup key={cat} label={t(CATEGORY_LABEL_KEYS[cat])}>
                  {items.map((s) => (
                    <option key={s.id} value={s.id}>
                      {scenarioName(s, locale)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <div className="hsim-result">
            <div className="hsim-result-head">
              <span className="hsim-result-icon" aria-hidden="true">{scenario.icon}</span>
              <div>
                <h3 className="hsim-result-name">{scenarioName(scenario, locale)}</h3>
                <p className="hsim-result-summary">{scenarioSummary(scenario, locale)}</p>
              </div>
            </div>

            <div className="hsim-total-row">
              <span className="hsim-total-label">{t('healthSim.totalCost')}</span>
              <span className="hsim-total-value">{formatEuro(breakdown.total, locale)}</span>
            </div>

            <div
              className="hsim-bar"
              role="img"
              aria-label={t('healthSim.barAria', {
                public: formatEuro(breakdown.publicCovered, locale),
                oop: formatEuro(breakdown.outOfPocket, locale),
              })}
            >
              {breakdown.publicCovered > 0 && (
                <span
                  className="hsim-bar-seg hsim-bar-seg--public"
                  style={{ width: `${breakdown.publicPct}%` }}
                />
              )}
              {breakdown.outOfPocket > 0 && (
                <span
                  className="hsim-bar-seg hsim-bar-seg--oop"
                  style={{ width: `${breakdown.outOfPocketPct}%` }}
                />
              )}
            </div>

            <ul className="hsim-legend">
              <li className="hsim-legend-item hsim-legend-item--public">
                <span className="hsim-legend-dot" aria-hidden="true" />
                <span className="hsim-legend-label">{t('healthSim.publicCovered')}</span>
                <span className="hsim-legend-amount">{formatEuro(breakdown.publicCovered, locale)}</span>
                <span className="hsim-legend-pct">{Math.round(breakdown.publicPct)}%</span>
              </li>
              <li className="hsim-legend-item hsim-legend-item--oop">
                <span className="hsim-legend-dot" aria-hidden="true" />
                <span className="hsim-legend-label">{t('healthSim.outOfPocket')}</span>
                <span className="hsim-legend-amount">{formatEuro(breakdown.outOfPocket, locale)}</span>
                <span className="hsim-legend-pct">{Math.round(breakdown.outOfPocketPct)}%</span>
              </li>
            </ul>

            <div className="hsim-oop-callout">
              <div className="hsim-oop-callout-text">
                <span className="hsim-oop-callout-label">{t('healthSim.youPay')}</span>
                <span className="hsim-oop-callout-note">{t('healthSim.youPayNote')}</span>
              </div>
              <span className="hsim-oop-callout-value">{formatEuro(breakdown.outOfPocket, locale)}</span>
            </div>
          </div>

          <div className="hsim-notes">
            <div className="hsim-note">
              <span className="hsim-note-tag">{t('healthSim.publicRule')}</span>
              <p>{scenarioPublicRateNote(scenario, locale)}</p>
            </div>
            <div className="hsim-note">
              <span className="hsim-note-tag">{t('healthSim.goodToKnow')}</span>
              <p>{scenarioFrenchNote(scenario, locale)}</p>
            </div>
          </div>

          {breakdown.outOfPocket > 0 && (
            <div className="hsim-cta">
              <div className="hsim-cta-text">
                <strong>{t('healthSim.ctaTitle')}</strong>
                <p>{t('healthSim.ctaBody')}</p>
              </div>
              <Link to="/top-up" className="btn btn-primary btn-sm" onClick={onClose}>
                {t('healthSim.ctaButton')}
              </Link>
            </div>
          )}

          <p className="hsim-disclaimer">{t('healthSim.disclaimer')}</p>
        </div>

        <footer className="hsim-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {t('common.close')}
          </button>
        </footer>
      </div>
    </div>
  )
}
