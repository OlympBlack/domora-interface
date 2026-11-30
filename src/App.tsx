import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { ListingsPage } from './pages/ListingsPage'
import { ListingDetailPage } from './pages/ListingDetailPage'
import { LoginPage, RegisterPage, VerifyEmailPage } from './pages/AuthPages'
import { AccountPage } from './pages/AccountPage'
import { PartnerPage } from './pages/PartnerPage'
import { AdminPage } from './pages/AdminPage'
import { WantedPage } from './pages/WantedPage'
import { PaymentReturnPage } from './pages/PaymentReturnPage'
import { AuthProvider } from './components/AuthProvider'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'

function NotFoundPage() {
  return (
    <div className="container page-content empty-state">
      <h1>Page introuvable</h1>
      <p>La page demandée n’existe pas ou a été déplacée.</p>
      <Link className="btn btn-primary" to="/">Retour à l’accueil</Link>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="annonces" element={<ListingsPage />} />
            <Route path="annonces/:id" element={<ListingDetailPage />} />
            <Route path="recherches" element={<WantedPage />} />
            <Route path="connexion" element={<LoginPage />} />
            <Route path="inscription" element={<RegisterPage />} />
            <Route path="verifier" element={<VerifyEmailPage />} />
            <Route path="paiement/retour" element={<PaymentReturnPage />} />
            <Route path="espace" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
            <Route path="partenaire" element={<ProtectedRoute><PartnerPage /></ProtectedRoute>} />
            <Route path="administration" element={<ProtectedRoute roles={['moderator', 'functional_admin', 'technical_admin', 'super_admin']}><AdminPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
