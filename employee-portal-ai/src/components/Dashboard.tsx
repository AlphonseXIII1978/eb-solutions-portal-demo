import { Link } from 'react-router-dom'
import { useCallback, useMemo, useState } from 'react'
import { usePortal } from '../context/PortalContext'
import { useProfile } from '../context/ProfileContext'
import { useTranslation } from '../lib/i18n'
import {
  getDemoEmployee,
  getServiceRecommendations,
  getPrimaryContract,
  getWellnessContract,
  getDashboardKpis,
  getBenefitsUtilization,
  getWellnessMileage,
  getDailyInsight,
  getHomeNotifications,
  getRecentActivity,
  getTopUpRecommendations,
  getImportantDates,
  type DashboardKpi,
} from '../lib/data'
import { recommendationTileId, getDefaultTileOrder, type DashboardTileId } from '../lib/dashboardTiles'
import { planDetailPath } from '../lib/plans'
import { ADVISOR, getUpcomingSlots, advisorRole, branchName, bookingWeekday, bookingMonth } from '../lib/contactAdvisor'
import { useDashboardTileOrder } from '../hooks/useDashboardTileOrder'
import { DashboardTilesGrid } from './home/DashboardTilesGrid'
import { MutuelleCardVisual } from './home/MutuelleCardVisual'
import { MutuelleCardModal } from './home/MutuelleCardModal'
import { WellnessMileageModal } from './home/WellnessMileageModal'
import { WellnessMileageIcon } from './home/WellnessMileageIcon'
import { HealthSimulatorModal } from './home/HealthSimulatorModal'
import { computeBreakdown, formatEuro, getScenario, scenarioName } from '../lib/healthSimulator'
import { StatusBadge } from './ui/StatusBadge'

const SERVICE_ICONS: Record<string, string> = {
  'SVC-WELL-001': '🩺',
  'SVC-MH-001': '🧠',
  'SVC-WELL-002': '🏋️',
  'SVC-TEL-001': '📱',
  'SVC-EAP-001': '💬',
  Action: '⚡',
}

const CATEGORY_COLORS: Record<string, string> = {
  Preventive: 'teal',
  'Mental Health': 'navy',
  Wellness: 'coral',
  Telemedicine: 'green',
  Action: 'coral',
}

const TILE_LABEL_KEYS: Record<string, string> = {
  'tile-benefits-utilization': 'home.tileBenefitsUtilization',
  activity: 'home.tileActivity',
  coverage: 'home.tileCoverage',
  topup: 'home.tileTopup',
  'quick-actions': 'home.tileQuickActions',
  'medical-certificate': 'home.tileMedicalCertificate',
  'important-dates': 'home.tileImportantDates',
  'member-services': 'home.tileMemberServices',
  'tile-advisor': 'home.tileAdvisor',
  'tile-book-consultation': 'home.tileBookConsultation',
  'tile-profile': 'home.tileProfile',
  'tile-family': 'home.tileFamily',
  'health-simulator': 'home.tileHealthSimulator',
}

function KpiCard({ kpi, onChat }: { kpi: DashboardKpi; onChat: (p: string) => void }) {
  const inner = (
    <>
      <span className={`home-kpi-icon home-kpi-icon--${kpi.accent}`} aria-hidden="true">
        {kpi.icon}
      </span>
      <span className="home-kpi-value">{kpi.value}</span>
      <span className="home-kpi-body">
        <span className="home-kpi-label">{kpi.label}</span>
        <span className="home-kpi-sub">{kpi.subtext}</span>
      </span>
    </>
  )

  if (kpi.chatPrompt) {
    return (
      <button
        type="button"
        className={`home-kpi-card home-kpi-card--${kpi.accent}`}
        onClick={() => onChat(kpi.chatPrompt!)}
      >
        {inner}
      </button>
    )
  }

  if (kpi.link) {
    return (
      <Link to={kpi.link} className={`home-kpi-card home-kpi-card--${kpi.accent}`}>
        {inner}
      </Link>
    )
  }

  return <div className={`home-kpi-card home-kpi-card--${kpi.accent}`}>{inner}</div>
}

export function Dashboard() {
  const { openChatWithPrompt, locale } = usePortal()
  const { profile } = useProfile()
  const { t, formatDate, greeting, tc } = useTranslation()
  const [cardModalOpen, setCardModalOpen] = useState(false)
  const [wellnessMileageOpen, setWellnessMileageOpen] = useState(false)
  const [healthSimOpen, setHealthSimOpen] = useState(false)
  const [healthSimScenarioId, setHealthSimScenarioId] = useState<string | undefined>(undefined)
  const employee = getDemoEmployee()
  const recommendations = useMemo(() => getServiceRecommendations(locale), [locale])
  const primaryContract = getPrimaryContract()
  const wellnessContract = getWellnessContract()
  const kpis = useMemo(() => getDashboardKpis(locale), [locale])
  const utilization = useMemo(() => getBenefitsUtilization(locale), [locale])
  const wellnessMileage = useMemo(() => getWellnessMileage(locale), [locale])
  const dailyInsight = useMemo(() => getDailyInsight(locale), [locale])
  const homeNotifications = useMemo(() => getHomeNotifications(locale), [locale])
  const activity = getRecentActivity()
  const topUpRecs = useMemo(() => getTopUpRecommendations().slice(0, 2), [])
  const importantDates = useMemo(() => getImportantDates(locale), [locale])
  const upcomingSlots = useMemo(() => getUpcomingSlots(3), [])
  const advisorRoleLabel = advisorRole(locale)
  const branchNameLabel = branchName(locale)
  const advisorInitials = `${ADVISOR.firstName[0]}${ADVISOR.lastName[0]}`
  const profileInitials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`

  const wmTierLabel = useCallback(
    (tier: string) => t(`home.wellnessMileageTier${tier.charAt(0).toUpperCase()}${tier.slice(1)}`),
    [t]
  )
  const wmProgressPct = useMemo(() => {
    const base: Record<string, number> = { explorer: 0, silver: 55, gold: 70, platinum: 85 }
    const nextBase: Record<string, number> = { explorer: 55, silver: 70, gold: 85 }
    const { tier, score, nextTier } = wellnessMileage
    if (!nextTier) return 100
    const span = nextBase[tier] - base[tier]
    if (span <= 0) return 100
    return Math.min(100, Math.max(0, ((score - base[tier]) / span) * 100))
  }, [wellnessMileage])

  const quickActions = useMemo(
    () => [
      { labelKey: 'home.quickSubmitClaim', icon: '📄', to: '/claims?new=true', prompt: null },
      { labelKey: 'home.quickTelemedicine', icon: '📱', to: '/services', prompt: 'How do I access telemedicine?' },
      { labelKey: 'home.quickMentalHealth', icon: '🧠', to: '/services', prompt: 'How many psychologist sessions am I entitled to?' },
      { labelKey: 'home.quickTravel', icon: '✈️', to: '/coverage', prompt: 'Am I covered when traveling abroad?' },
      { labelKey: 'home.quickDependent', icon: '👨‍👩‍👧', to: '/coverage', prompt: 'How do I add a dependent to my coverage?' },
      { labelKey: 'home.quickTopUp', icon: '➕', to: '/top-up', prompt: null },
    ],
    []
  )

  const defaultTileOrder = useMemo(
    () => getDefaultTileOrder(recommendations, topUpRecs.length > 0),
    [recommendations, topUpRecs.length]
  )

  const healthSimPreview = useMemo(() => {
    const scenario = getScenario('surgery')
    return { scenario, breakdown: computeBreakdown(scenario) }
  }, [])

  const openHealthSim = useCallback((scenarioId?: string) => {
    setHealthSimScenarioId(scenarioId)
    setHealthSimOpen(true)
  }, [])

  const recByTileId = useMemo(() => {
    const map = new Map<DashboardTileId, (typeof recommendations)[number]>()
    for (const rec of recommendations) {
      map.set(recommendationTileId(rec), rec)
    }
    return map
  }, [recommendations])

  const {
    tileOrder,
    hiddenTiles,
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
  } = useDashboardTileOrder(defaultTileOrder)

  const getTileClassName = useCallback(
    (id: DashboardTileId) => {
      if (id.startsWith('rec-')) {
        const rec = recByTileId.get(id)
        const cat = rec?.category ?? 'Wellness'
        const color = CATEGORY_COLORS[cat] ?? 'teal'
        return `home-tile--rec home-rec-card home-rec-card--${color}`
      }
      const map: Record<string, string> = {
        'tile-benefits-utilization': 'home-tile--panel home-util-card',
        activity: 'home-tile--panel home-activity-card',
        coverage: 'home-tile--panel home-coverage-card',
        topup: 'home-tile--panel home-topup-card',
        'quick-actions': 'home-tile--panel quick-actions-card',
        'medical-certificate': 'home-tile--panel home-medical-card-tile',
        'important-dates': 'home-tile--panel home-dates-card',
        'member-services': 'home-tile--panel home-support-card',
        'tile-advisor': 'home-tile--panel home-advisor-card',
        'tile-book-consultation': 'home-tile--panel home-booking-card',
        'tile-profile': 'home-tile--panel home-profile-card',
        'tile-family': 'home-tile--panel home-family-card',
        'health-simulator': 'home-tile--panel home-hsim-card',
      }
      return map[id] ?? 'home-tile--panel'
    },
    [recByTileId]
  )

  const getTileLabel = useCallback(
    (id: DashboardTileId) => {
      if (id.startsWith('rec-')) {
        return recByTileId.get(id)?.name ?? t('home.tileRecommendation')
      }
      const key = TILE_LABEL_KEYS[id]
      return key ? t(key) : id
    },
    [recByTileId, t]
  )

  const renderTile = useCallback(
    (id: DashboardTileId) => {
      if (id.startsWith('rec-')) {
        const rec = recByTileId.get(id)
        if (!rec) return null
        const cat = rec.category ?? 'Wellness'
        const icon = SERVICE_ICONS[rec.serviceId ?? cat] ?? '✦'
        return (
          <>
            <div className="home-tile-content">
              <div className="home-rec-card-top">
                <span className="home-rec-icon" aria-hidden="true">{icon}</span>
                <span className="home-rec-cat">{tc(cat)}</span>
              </div>
              <h3 className="home-tile-title">{rec.name}</h3>
              <p className="home-tile-desc">{rec.reason}</p>
            </div>
            <div className="home-tile-footer home-rec-actions">
              {rec.serviceId ? (
                <Link to="/services" className="btn btn-primary btn-sm">
                  {t('home.accessBtn')}
                </Link>
              ) : (
                <Link to="/claims" className="btn btn-primary btn-sm">
                  {t('common.resolve')}
                </Link>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  openChatWithPrompt(
                    rec.serviceId
                      ? `Tell me more about ${rec.name}`
                      : 'What is the status of my claims?'
                  )
                }
              >
                {t('common.askAI')}
              </button>
            </div>
          </>
        )
      }

      switch (id) {
        case 'tile-benefits-utilization':
          return (
            <>
              <h2 className="home-tile-heading">{t('home.tileBenefitsUtilization')}</h2>
              <div className="home-tile-content">
                <ul className="home-util-list home-util-list--compact">
                  {utilization.map((meter) => {
                    const pct = meter.total > 0 ? Math.min(100, (meter.used / meter.total) * 100) : 0
                    const displayPct =
                      meter.id === 'screening' && meter.status === 'warning'
                        ? 100
                        : meter.id === 'gym'
                          ? meter.used > 0
                            ? 100
                            : 0
                          : pct
                    return (
                      <li key={meter.id} className={`home-util-item home-util-item--${meter.status}`}>
                        <div className="home-util-header">
                          <span className="home-util-label">{meter.label}</span>
                          <span className="home-util-stat">
                            {meter.id === 'gym'
                              ? meter.used > 0
                                ? t('home.claimed')
                                : t('home.availableLabel')
                              : `${meter.used}/${meter.total}`}
                          </span>
                        </div>
                        <div
                          className="home-util-bar"
                          role="progressbar"
                          aria-label={meter.label}
                          aria-valuenow={displayPct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div className="home-util-fill" style={{ width: `${displayPct}%` }} />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
              {wellnessContract && (
                <div className="home-tile-footer">
                  <Link
                    to={planDetailPath('wellness-pack')}
                    className="btn btn-secondary btn-sm home-tile-footer-btn"
                  >
                    {t('planDetail.managePlan')}
                  </Link>
                </div>
              )}
            </>
          )

        case 'activity':
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileActivity')}</h2>
                <Link to="/claims" className="card-link home-tile-link">{t('home.allActivity')}</Link>
              </div>
              <div className="home-tile-content">
                {activity.length === 0 ? (
                  <p className="empty-state">{t('home.noRecentActivity')}</p>
                ) : (
                  <ol className="home-activity-list home-activity-list--compact">
                    {activity.map((item) => (
                      <li key={item.id} className="home-activity-item">
                        <div className="home-activity-dot" aria-hidden="true" />
                        <div className="home-activity-body">
                          <strong>{item.type}</strong>
                          <span className="home-activity-note">{item.event}</span>
                        </div>
                        <StatusBadge status={item.status} size="sm" />
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </>
          )

        case 'coverage':
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileCoverage')}</h2>
                <Link to={planDetailPath('global-health-plus')} className="card-link home-tile-link">{t('planDetail.managePlan')}</Link>
              </div>
              <div className="home-tile-content">
                <div className="plan-badge plan-badge--sm">{primaryContract.productName}</div>
                <StatusBadge status={primaryContract.status} size="sm" />
                <dl className="detail-list detail-list--compact">
                  <div>
                    <dt>{t('home.renewal')}</dt>
                    <dd>{primaryContract.renewalDate}</dd>
                  </div>
                  <div>
                    <dt>{t('common.employer')}</dt>
                    <dd>{primaryContract.premiumSplit?.employerPercent ?? 75}%</dd>
                  </div>
                  <div>
                    <dt>{t('home.dependents')}</dt>
                    <dd>{primaryContract.dependents?.length ?? 0}</dd>
                  </div>
                  <div>
                    <dt>{t('home.contract')}</dt>
                    <dd className="home-tile-mono">{primaryContract.contractId}</dd>
                  </div>
                </dl>
              </div>
            </>
          )

        case 'topup':
          return (
            <>
              <h2 className="home-tile-heading">{t('home.tileTopup')}</h2>
              <div className="home-tile-content">
                <ul className="home-topup-list home-topup-list--compact">
                  {topUpRecs.map((opt) => (
                    <li key={opt.optionId}>
                      <strong>{opt.name}</strong>
                      <span>€{opt.monthlyPremiumEmployee}{t('common.perMonth')}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="home-tile-footer">
                <Link to="/top-up" className="btn btn-secondary btn-sm home-tile-footer-btn">
                  {t('home.exploreTopUp')}
                </Link>
              </div>
            </>
          )

        case 'quick-actions':
          return (
            <>
              <h2 className="home-tile-heading">{t('home.tileQuickActions')}</h2>
              <div className="home-tile-content home-tile-content--flush">
                <div className="home-quick-grid home-quick-grid--compact">
                  {quickActions.map((action) =>
                    action.prompt ? (
                      <button
                        key={action.labelKey}
                        type="button"
                        className="home-quick-btn"
                        onClick={() => openChatWithPrompt(action.prompt!)}
                      >
                        <span aria-hidden="true">{action.icon}</span>
                        {t(action.labelKey)}
                      </button>
                    ) : (
                      <Link key={action.labelKey} to={action.to} className="home-quick-btn">
                        <span aria-hidden="true">{action.icon}</span>
                        {t(action.labelKey)}
                      </Link>
                    )
                  )}
                </div>
              </div>
            </>
          )

        case 'medical-certificate':
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileMedicalCertificate')}</h2>
                <Link to="/coverage" className="card-link home-tile-link">
                  {t('common.details')}
                </Link>
              </div>
              <div className="home-tile-content home-tile-content--flush">
                <MutuelleCardVisual
                  employee={employee}
                  primaryContract={primaryContract}
                  compact
                />
              </div>
              <div className="home-tile-footer">
                <button
                  type="button"
                  className="btn btn-primary btn-sm home-tile-footer-btn"
                  onClick={() => setCardModalOpen(true)}
                >
                  {t('home.viewFullCard')}
                </button>
              </div>
            </>
          )

        case 'important-dates':
          return (
            <>
              <h2 className="home-tile-heading">{t('home.tileImportantDates')}</h2>
              <div className="home-tile-content">
                <ul className="home-dates-list">
                  {importantDates.map((item) => (
                    <li key={item.id} className={`home-dates-item home-dates-item--${item.accent}`}>
                      <span className="home-dates-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <div className="home-dates-body">
                        <strong>{item.label}</strong>
                        <span className="home-dates-when">{item.date}</span>
                        <span className="home-dates-note">{item.note}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )

        case 'member-services':
          return (
            <>
              <h2 className="home-tile-heading">{t('home.tileMemberServices')}</h2>
              <div className="home-tile-content">
                <ul className="home-support-list">
                  <li>
                    <span className="home-support-label">{t('home.memberServicesPhone')}</span>
                    <a href="tel:+3318005550100" className="home-support-value">
                      +33 1 800 555 0100
                    </a>
                    <span className="home-support-note">{t('home.memberServicesHours')}</span>
                  </li>
                  <li>
                    <span className="home-support-label">{t('home.memberServicesEmergency')}</span>
                    <span className="home-support-value home-support-value--emergency">15 · 112</span>
                  </li>
                  <li>
                    <span className="home-support-label">{t('home.memberServicesMental')}</span>
                    <span className="home-support-value">3114</span>
                  </li>
                </ul>
              </div>
              <div className="home-tile-footer">
                <Link to="/contact" className="btn btn-primary btn-sm home-tile-footer-btn">
                  {t('nav.contactShort')}
                </Link>
              </div>
            </>
          )

        case 'tile-advisor':
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileAdvisor')}</h2>
                <Link to="/contact" className="card-link home-tile-link">
                  {t('home.viewContact')}
                </Link>
              </div>
              <div className="home-tile-content">
                <div className="home-advisor-compact">
                  <div className="home-advisor-compact-avatar" aria-hidden="true">
                    {advisorInitials}
                  </div>
                  <div>
                    <strong className="home-advisor-compact-name">
                      {ADVISOR.firstName} {ADVISOR.lastName}
                    </strong>
                    <span className="home-advisor-compact-role">{advisorRoleLabel}</span>
                  </div>
                </div>
                <dl className="home-advisor-details">
                  <div>
                    <dt>{t('contact.email')}</dt>
                    <dd>
                      <a href={`mailto:${ADVISOR.email}`}>{ADVISOR.email}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>{t('contact.officePhone')}</dt>
                    <dd>
                      <a href={`tel:${ADVISOR.phone.replace(/\s/g, '')}`}>{ADVISOR.phone}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>{t('home.advisorBranch')}</dt>
                    <dd>{branchNameLabel}</dd>
                  </div>
                </dl>
              </div>
              <div className="home-tile-footer">
                <Link to="/contact" className="btn btn-primary btn-sm home-tile-footer-btn">
                  {t('home.contactAdvisor')}
                </Link>
              </div>
            </>
          )

        case 'tile-book-consultation':
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileBookConsultation')}</h2>
                <Link to="/contact#booking" className="card-link home-tile-link">
                  {t('home.bookNow')}
                </Link>
              </div>
              <div className="home-tile-content">
                <p className="home-booking-intro">{t('home.bookingIntro')}</p>
                <ul className="home-booking-types-mini">
                  <li>{t('contact.consultLifePlanning')}</li>
                  <li>{t('contact.consultInsurance')}</li>
                </ul>
                <p className="home-booking-slots-label">{t('home.nextSlots')}</p>
                <ul className="home-booking-slots-list">
                  {upcomingSlots.map((slot) => {
                    const weekday = bookingWeekday(locale, slot).slice(0, 3)
                    const month = bookingMonth(locale, slot)
                    return (
                      <li key={`${slot.date}-${slot.time}`}>
                        <Link to="/contact#booking" className="home-booking-slot-chip">
                          <span className="home-booking-slot-date">
                            {weekday} {slot.dayNum} {month}
                          </span>
                          <span className="home-booking-slot-time">{slot.time}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
              <div className="home-tile-footer">
                <Link to="/contact#booking" className="btn btn-primary btn-sm home-tile-footer-btn">
                  {t('home.bookConsultation')}
                </Link>
              </div>
            </>
          )

        case 'tile-profile':
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileProfile')}</h2>
                <Link to="/profile" className="card-link home-tile-link">
                  {t('home.editProfile')}
                </Link>
              </div>
              <div className="home-tile-content">
                <div className="home-profile-compact">
                  <div className="home-profile-compact-avatar" aria-hidden="true">
                    {profileInitials}
                  </div>
                  <div>
                    <strong className="home-profile-compact-name">
                      {profile.firstName} {profile.lastName}
                    </strong>
                    <span className="home-profile-compact-meta">{profile.email}</span>
                  </div>
                </div>
                <dl className="home-profile-details">
                  <div>
                    <dt>{t('profile.mobile')}</dt>
                    <dd>{profile.mobile}</dd>
                  </div>
                  <div>
                    <dt>{t('home.profileLocation')}</dt>
                    <dd>
                      {profile.address.city}, {profile.address.country}
                    </dd>
                  </div>
                  <div>
                    <dt>{t('home.dependents')}</dt>
                    <dd>{profile.dependents.length}</dd>
                  </div>
                </dl>
              </div>
              <div className="home-tile-footer">
                <Link to="/profile" className="btn btn-secondary btn-sm home-tile-footer-btn">
                  {t('home.editProfile')}
                </Link>
              </div>
            </>
          )

        case 'tile-family':
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileFamily')}</h2>
                <Link to="/profile" className="card-link home-tile-link">
                  {t('home.manageFamily')}
                </Link>
              </div>
              <div className="home-tile-content">
                <p className="home-family-count">
                  {t('home.familyCount', { count: profile.dependents.length })}
                </p>
                {profile.dependents.length === 0 ? (
                  <p className="home-family-empty">{t('profile.noFamilyMembers')}</p>
                ) : (
                  <ul className="home-family-list">
                    {profile.dependents.slice(0, 3).map((dep) => (
                      <li key={dep.dependentId} className="home-family-item">
                        <div className="home-family-item-body">
                          <strong>
                            {dep.firstName} {dep.lastName}
                          </strong>
                          <span>
                            {t(`profile.relationship.${dep.relationship as 'Spouse' | 'Child' | 'Partner'}`) ||
                              dep.relationship}
                          </span>
                        </div>
                        <StatusBadge status={dep.status} size="sm" />
                      </li>
                    ))}
                    {profile.dependents.length > 3 && (
                      <li className="home-family-more">
                        {t('home.familyMore', { count: profile.dependents.length - 3 })}
                      </li>
                    )}
                  </ul>
                )}
              </div>
              <div className="home-tile-footer">
                <Link to="/profile" className="btn btn-primary btn-sm home-tile-footer-btn">
                  {t('profile.addFamilyMember')}
                </Link>
              </div>
            </>
          )

        case 'health-simulator': {
          const { scenario, breakdown } = healthSimPreview
          return (
            <>
              <div className="home-tile-heading-row">
                <h2 className="home-tile-heading">{t('home.tileHealthSimulator')}</h2>
                <span className="home-hsim-badge">{t('healthSim.basisFr')}</span>
              </div>
              <div className="home-tile-content">
                <p className="home-hsim-desc">{t('healthSim.tileDesc')}</p>
                <div className="home-hsim-example">
                  <div className="home-hsim-example-head">
                    <span className="home-hsim-example-icon" aria-hidden="true">{scenario.icon}</span>
                    <span className="home-hsim-example-name">{scenarioName(scenario, locale)}</span>
                    <span className="home-hsim-example-total">{formatEuro(breakdown.total, locale)}</span>
                  </div>
                  <div className="hsim-bar hsim-bar--mini" aria-hidden="true">
                    <span className="hsim-bar-seg hsim-bar-seg--public" style={{ width: `${breakdown.publicPct}%` }} />
                    <span className="hsim-bar-seg hsim-bar-seg--oop" style={{ width: `${breakdown.outOfPocketPct}%` }} />
                  </div>
                  <div className="home-hsim-example-oop">
                    <span>{t('healthSim.youPay')}</span>
                    <strong>{formatEuro(breakdown.outOfPocket, locale)}</strong>
                  </div>
                </div>
              </div>
              <div className="home-tile-footer">
                <button
                  type="button"
                  className="btn btn-primary btn-sm home-tile-footer-btn"
                  onClick={() => openHealthSim()}
                >
                  {t('healthSim.openSimulator')}
                </button>
              </div>
            </>
          )
        }

        default:
          return null
      }
    },
    [recByTileId, utilization, activity, primaryContract, wellnessContract, topUpRecs, importantDates, employee, profile, upcomingSlots, advisorRoleLabel, branchNameLabel, advisorInitials, profileInitials, locale, openChatWithPrompt, t, tc, quickActions, healthSimPreview, openHealthSim]
  )

  const cardSuffix = employee.mutuelleCardNumber?.slice(-4) ?? '2345'

  return (
    <div className="dashboard home-dashboard">
      <section className="home-hero" aria-labelledby="welcome-heading">
        <div className="home-hero-bg" aria-hidden="true">
          <div className="home-hero-orb home-hero-orb--1" />
          <div className="home-hero-orb home-hero-orb--2" />
        </div>

        <div className="home-hero-main">
          <div className="home-hero-text">
            <p className="home-hero-date">{formatDate()}</p>
            <p className="welcome-label">{t('home.portalLabel')}</p>
            <h1 id="welcome-heading">
              {greeting()}, {employee.firstName}
            </h1>
            <p className="welcome-meta">
              {employee.company} · {employee.department} · {employee.workLocation}
            </p>
            <div className="home-hero-chips">
              <Link
                to={planDetailPath('global-health-plus')}
                className="home-plan-chip home-plan-chip--primary home-plan-chip--link"
              >
                {primaryContract.productName}
              </Link>
              {wellnessContract && (
                <Link
                  to={planDetailPath('wellness-pack')}
                  className="home-plan-chip home-plan-chip--wellness home-plan-chip--link"
                >
                  {wellnessContract.productName}
                </Link>
              )}
              <button
                type="button"
                className="home-plan-chip home-plan-chip--muted home-plan-chip--link"
                onClick={() => setCardModalOpen(true)}
                aria-label={t('home.viewFullCard')}
              >
                {t('home.cardSuffix', { suffix: cardSuffix })}
              </button>
            </div>
          </div>

          <div className="home-hero-aside">
            <button
              type="button"
              className={`home-wm-card home-wm-card--${wellnessMileage.tier}`}
              onClick={() => setWellnessMileageOpen(true)}
              aria-label={t('home.wellnessMileageAria', {
                score: String(wellnessMileage.score),
                label: wellnessMileage.label,
              })}
            >
              <div className="home-wm-card-shine" aria-hidden="true" />
              <div className="home-wm-card-top">
                <p className="home-wm-card-program">{t('home.wellnessMileageProgram')}</p>
                <span
                  className="home-wm-streak"
                  aria-label={`${wellnessMileage.streakWeeks} ${t('home.wmStreakLabel')}`}
                >
                  <span aria-hidden="true">🔥</span>
                  {wellnessMileage.streakWeeks}
                </span>
              </div>
              <div className="home-wm-card-body">
                <WellnessMileageIcon
                  variant="onDark"
                  size={40}
                  className="home-wm-card-badge"
                />
                <p className="home-wm-card-miles">
                  {wellnessMileage.score.toLocaleString()}
                  <span>{t('home.wellnessMileageMilesUnit')}</span>
                </p>
                <span className={`home-wm-card-tier home-wm-card-tier--${wellnessMileage.tier}`}>
                  {wellnessMileage.label}
                </span>
              </div>
              <div className="home-wm-progress">
                <div
                  className="home-wm-progress-track"
                  role="progressbar"
                  aria-label={
                    wellnessMileage.nextTier && wellnessMileage.milesToNextTier != null
                      ? t('home.wellnessMileageMilesToNext', {
                          miles: String(wellnessMileage.milesToNextTier),
                          tier: wmTierLabel(wellnessMileage.nextTier),
                        })
                      : t('home.wmAtTopTier')
                  }
                  aria-valuenow={Math.round(wmProgressPct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="home-wm-progress-fill" style={{ width: `${wmProgressPct}%` }} />
                </div>
                {wellnessMileage.nextTier && wellnessMileage.milesToNextTier != null && (
                  <span className="home-wm-progress-note">
                    {t('home.wellnessMileageMilesToNext', {
                      miles: String(wellnessMileage.milesToNextTier),
                      tier: wmTierLabel(wellnessMileage.nextTier),
                    })}
                  </span>
                )}
              </div>
            </button>
            <div className="home-hero-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openChatWithPrompt('Show me my current plan and benefits')}
              >
                {t('home.askBenefitsAssistant')}
              </button>
              <Link to="/claims?new=true" className="btn btn-ghost home-hero-btn-secondary">
                {t('home.submitClaim')}
              </Link>
            </div>
          </div>
        </div>

        <div className="welcome-wave" aria-hidden="true">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0,32 C360,48 720,0 1080,24 C1260,36 1380,40 1440,32 L1440,48 L0,48 Z"
              fill="#eef2f7"
            />
          </svg>
        </div>
      </section>

      <section className="home-kpi-strip" aria-label={t('home.benefitsOverview')}>
        <div className="home-kpi-scroll">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.id} kpi={kpi} onChat={openChatWithPrompt} />
          ))}
        </div>
      </section>

      {homeNotifications.length > 0 && (
        <section
          className="home-notifications"
          aria-labelledby="home-notifications-heading"
        >
          <div className="home-notifications-header">
            <h2 id="home-notifications-heading" className="home-notifications-title">
              {t('home.actionRequired')}
            </h2>
            <span className="home-notifications-count" aria-hidden="true">
              {homeNotifications.length}
            </span>
            <p className="home-notifications-summary">
              {t('home.actionRequiredSummary', { count: String(homeNotifications.length) })}
            </p>
          </div>
          <ul className="home-notifications-list" role="list">
            {homeNotifications.map((notification) => (
              <li key={notification.id}>
                <div className="home-alert home-alert--item" role="status">
                  <span className="home-alert-icon" aria-hidden="true">
                    !
                  </span>
                  <div className="home-alert-body">
                    <strong>{notification.title}</strong>
                    <p>{notification.body}</p>
                    {notification.details && notification.details.length > 0 && (
                      <ul className="home-alert-details">
                        {notification.details.map((detail) => (
                          <li key={detail}>{detail}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <Link to={notification.href} className="btn btn-secondary btn-sm">
                    {notification.ctaLabel}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <div className="home-notifications-footer">
            <Link to="/claims" className="home-notifications-view-all">
              {t('home.viewAllClaims')} →
            </Link>
          </div>
        </section>
      )}

      <section className="home-insight" aria-labelledby="insight-heading">
        <div className="home-insight-badge" aria-hidden="true">✦</div>
        <div className="home-insight-content">
          <p className="home-insight-kicker">{t('home.todaysFocus')}</p>
          <h2 id="insight-heading">{dailyInsight.title}</h2>
          <p>{dailyInsight.body}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm home-insight-cta"
          onClick={() => openChatWithPrompt(dailyInsight.chatPrompt)}
        >
          {dailyInsight.ctaLabel} →
        </button>
      </section>

      <DashboardTilesGrid
        tileOrder={tileOrder}
        hiddenTiles={hiddenTiles}
        dragState={dragState}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onHideTile={hideTile}
        onShowTile={showTile}
        onSaveLayout={saveLayout}
        onResetLayout={resetLayout}
        onSyncLayout={syncWithDefaults}
        renderTile={renderTile}
        getTileLabel={getTileLabel}
        getTileClassName={getTileClassName}
      />

      <MutuelleCardModal
        open={cardModalOpen}
        onClose={() => setCardModalOpen(false)}
        employee={employee}
        primaryContract={primaryContract}
      />
      <WellnessMileageModal
        open={wellnessMileageOpen}
        onClose={() => setWellnessMileageOpen(false)}
        mileage={wellnessMileage}
      />
      <HealthSimulatorModal
        open={healthSimOpen}
        onClose={() => setHealthSimOpen(false)}
        initialScenarioId={healthSimScenarioId}
      />
    </div>
  )
}
