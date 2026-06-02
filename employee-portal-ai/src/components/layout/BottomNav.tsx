import { NavLink } from 'react-router-dom'
import { usePortal } from '../../context/PortalContext'
import { useTranslation } from '../../lib/i18n'
import { BOTTOM_NAV_ROUTES, IconAssistant } from './BottomNavIcons'

export function BottomNav() {
  const { chatOpen, setChatOpen } = usePortal()
  const { t } = useTranslation()

  const closeChat = () => {
    if (chatOpen) setChatOpen(false)
  }

  const toggleChat = () => {
    setChatOpen(!chatOpen)
  }

  return (
    <nav className="bottom-nav" aria-label={t('nav.primaryNav')}>
      <ul className="bottom-nav-list">
        {BOTTOM_NAV_ROUTES.map(({ id, to, end, Icon }) => {
          const label = t(`nav.${id}`)
          const shortLabel = t(`nav.${id}Short`)
          return (
            <li key={id} className="bottom-nav-item">
              <NavLink
                to={to}
                end={end}
                title={label}
                className={({ isActive }) =>
                  `bottom-nav-link${isActive ? ' bottom-nav-link--active' : ''}`
                }
                onClick={closeChat}
                aria-label={label}
              >
                {({ isActive }) => (
                  <>
                    <span className="bottom-nav-icon-wrap" aria-hidden="true">
                      <Icon className="bottom-nav-icon" />
                      {isActive && <span className="bottom-nav-active-indicator" />}
                    </span>
                    <span className="bottom-nav-label">{shortLabel}</span>
                    {isActive && (
                      <span className="visually-hidden">{t('common.currentPage')}</span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          )
        })}

        <li className="bottom-nav-item bottom-nav-item--assistant">
          <button
            id="bottom-nav-assistant-anchor"
            type="button"
            title={chatOpen ? t('common.closeAssistant') : t('common.openAssistant')}
            className={`bottom-nav-link bottom-nav-link--assistant${chatOpen ? ' bottom-nav-link--active' : ''}`}
            onClick={toggleChat}
            aria-expanded={chatOpen}
            aria-controls="benefits-assistant-panel"
            aria-label={chatOpen ? t('common.closeAssistant') : t('common.openAssistantFull')}
          >
            <span className="bottom-nav-assistant-glow" aria-hidden="true" />
            <span className="bottom-nav-icon-wrap bottom-nav-icon-wrap--assistant" aria-hidden="true">
              <IconAssistant className="bottom-nav-icon" />
              <span className="bottom-nav-assistant-spark" aria-hidden="true">✦</span>
            </span>
            <span className="bottom-nav-label bottom-nav-label--assistant">{t('common.askAI')}</span>
          </button>
        </li>
      </ul>
    </nav>
  )
}
