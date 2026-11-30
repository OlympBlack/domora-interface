import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Building2, LayoutDashboard, LogOut, Menu, Search, ShieldCheck, X } from 'lucide-react'
import { useAuth, isAdmin } from '../hooks/useAuth'
import { errorMessage } from '../lib/api'

const CURRENT_YEAR = new Date().getFullYear()

export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout(): Promise<void> {
    try {
      await logout()
      navigate('/')
    } catch (logoutError) {
      setError(errorMessage(logoutError))
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><Building2 size={22} /></span>
            <span>Domora</span>
          </Link>

          <button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Ouvrir le menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>Accueil</NavLink>
            <NavLink to="/annonces" onClick={() => setMenuOpen(false)}>Annonces</NavLink>
            <NavLink to="/recherches" onClick={() => setMenuOpen(false)}>Biens recherchés</NavLink>
            {user != null && <NavLink to="/espace" onClick={() => setMenuOpen(false)}>Mon espace</NavLink>}
            {user != null && <NavLink to="/partenaire" onClick={() => setMenuOpen(false)}>Publier</NavLink>}
            {isAdmin(user?.roles) && <NavLink to="/administration" onClick={() => setMenuOpen(false)}>Administration</NavLink>}
            {user == null ? (
              <div className="nav-actions">
                <Link className="btn btn-ghost" to="/connexion" onClick={() => setMenuOpen(false)}>Connexion</Link>
                <Link className="btn btn-primary" to="/inscription" onClick={() => setMenuOpen(false)}>S’inscrire</Link>
              </div>
            ) : (
              <div className="nav-actions">
                <span className="nav-user"><ShieldCheck size={16} /> {user.name}</span>
                <button className="btn btn-ghost" type="button" onClick={() => void handleLogout()}><LogOut size={16} /> Déconnexion</button>
              </div>
            )}
          </nav>
        </div>
        {error !== '' && <div className="header-error">{error}</div>}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <div className="brand brand-footer"><span className="brand-mark"><Building2 size={20} /></span> Domora</div>
            <p>La plateforme de confiance pour trouver, publier et gérer vos biens au Maroc.</p>
          </div>
          <div className="footer-links">
            <Link to="/annonces"><Search size={16} /> Explorer les annonces</Link>
            <Link to="/partenaire"><LayoutDashboard size={16} /> Espace partenaire</Link>
            <Link to="/administration"><ShieldCheck size={16} /> Administration</Link>
          </div>
        </div>
        <div className="container footer-bottom">© {CURRENT_YEAR} Domora. Tous droits réservés.</div>
      </footer>
    </div>
  )
}
