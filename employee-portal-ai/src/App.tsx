import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { PortalProvider } from './context/PortalContext'
import { ProfileProvider } from './context/ProfileContext'
import { PortalLayout } from './components/layout/PortalLayout'
import { HomePage } from './pages/HomePage'
import { MyCoveragePage } from './pages/MyCoveragePage'
import { ClaimsPage } from './pages/ClaimsPage'
import { TopUpFlexiPage } from './pages/TopUpFlexiPage'
import { ServicesPage } from './pages/ServicesPage'
import { ContactPage } from './pages/ContactPage'
import { ProfilePage } from './pages/ProfilePage'
import { PlanDetailPage } from './pages/PlanDetailPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <PortalProvider>
        <ProfileProvider>
          <Routes>
            <Route element={<PortalLayout />}>
              <Route index element={<HomePage />} />
              <Route path="coverage" element={<MyCoveragePage />} />
              <Route path="top-up" element={<TopUpFlexiPage />} />
              <Route path="claims" element={<ClaimsPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="plans/:planSlug" element={<PlanDetailPage />} />
            </Route>
          </Routes>
        </ProfileProvider>
      </PortalProvider>
    </BrowserRouter>
  )
}

export default App
