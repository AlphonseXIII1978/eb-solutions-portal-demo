import { NavLink } from 'react-router-dom'
import { usePortal } from '../../context/PortalContext'
import { getDemoEmployee } from '../../lib/data'
import { useTranslation } from '../../lib/i18n'
import { LOCALES } from '../../lib/i18n/localeHelpers'

const NAV_ITEMS = [
  { to: '/', key: 'home', end: true },
  { to: '/coverage', key: 'coverage', end: false },
  { to: '/top-up', key: 'topup', end: false },
  { to: '/claims', key: 'claims', end: false },
  { to: '/services', key: 'services', end: false },
  { to: '/contact', key: 'contact', end: false },
  { to: '/profile', key: 'profile', end: false },
] as const

function EbSolutionsLogo() {
  return (
    <svg width="34" height="32" viewBox="0 0 40 36" fill="none" aria-hidden="true">
      <circle cx="14" cy="10" r="5" stroke="white" strokeWidth="1.8" />
      <path d="M8 28c0-6 3-10 6-10s6 4 6 10" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="26" cy="10" r="5" stroke="white" strokeWidth="1.8" />
      <path d="M20 28c0-6 3-10 6-10s6 4 6 10" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function PortalHeader() {
  const employee = getDemoEmployee()
  const { setChatOpen, locale, setLocale } = usePortal()
  const { t } = useTranslation()

  return (
    <header className="portal-header" role="banner">
      <div className="portal-header-inner">
        <NavLink to="/" className="portal-brand" aria-label={t('header.brandAria')}>
          <div className="brand-logo">
            <EbSolutionsLogo />
          </div>
          <div>
            <span className="brand-name">EB Solutions</span>
            <span className="brand-tag">{t('header.brandTag')}</span>
          </div>
        </NavLink>

        <nav className="portal-nav" aria-label={t('nav.mainNav')}>
          <ul className="nav-list">
            {NAV_ITEMS.map(({ to, key, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                >
                  {({ isActive }) => (
                    <span aria-current={isActive ? 'page' : undefined}>
                      {t(`nav.${key}`)}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="portal-header-actions">
          <div className="lang-switcher" role="group" aria-label={t('common.language')}>
            {LOCALES.map(({ id, label }, index) => (
              <span key={id} className="lang-switcher-item">
                {index > 0 && <span className="lang-divider" aria-hidden="true">|</span>}
                <button
                  type="button"
                  className={locale === id ? 'active' : ''}
                  aria-pressed={locale === id}
                  onClick={() => setLocale(id)}
                >
                  {label}
                </button>
              </span>
            ))}
          </div>
          <button
            type="button"
            className="header-ai-btn header-ai-btn--desktop"
            onClick={() => setChatOpen(true)}
            aria-label={t('common.openAssistant')}
          >
            <span className="header-ai-icon" aria-hidden="true">✦</span>
            <span className="header-ai-label">{t('common.askAI')}</span>
          </button>
          <div
            className="portal-user"
            aria-label={t('common.signedInAs', {
              name: `${employee.firstName} ${employee.lastName}`,
            })}
          >
            <span className="user-name">{employee.firstName} {employee.lastName}</span>
            <div className="user-avatar" aria-hidden="true">
              {employee.firstName[0]}
              {employee.lastName[0]}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
