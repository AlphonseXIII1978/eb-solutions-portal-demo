import { Outlet, useLocation } from 'react-router-dom'
import { PortalHeader } from './PortalHeader'
import { BottomNav } from './BottomNav'
import { Chatbot } from '../Chatbot'
import { usePortal } from '../../context/PortalContext'
import { useTranslation } from '../../lib/i18n'

export function PortalLayout() {
  const { chatOpen, setChatOpen, pendingPrompt, clearPendingPrompt } = usePortal()
  const { t } = useTranslation()
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <div className="app">
      <a href="#main-content" className="skip-link">
        {t('common.skipToMain')}
      </a>

      <PortalHeader />

      <main
        id="main-content"
        className={`portal-main${isHome ? ' portal-main--with-hero' : ''}`}
        tabIndex={-1}
      >
        <Outlet />
      </main>

      <footer className="portal-footer" role="contentinfo">
        <p>{t('footer.line1')}</p>
        <p className="footer-accessibility">
          {t('footer.help')}{' '}
          <a href="tel:+3318005550100">+33 1 800 555 0100</a>
          {' '}· {t('footer.emergency')} <strong>15</strong> {t('common.or')} <strong>112</strong>
        </p>
      </footer>

      <BottomNav />

      <Chatbot
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        initialPrompt={pendingPrompt}
        onPromptConsumed={clearPendingPrompt}
      />
    </div>
  )
}
