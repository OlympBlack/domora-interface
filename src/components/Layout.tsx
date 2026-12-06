import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Building2, LogOut, Mail, MapPin, Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react'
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
          <div className="footer-brand-col">
            <div className="brand brand-footer">
              <span className="brand-mark brand-mark-footer"><Building2 size={20} /></span>
              <span>Domora</span>
            </div>
            <p>La plateforme de confiance pour trouver, réserver et gérer vos biens immobiliers en toute sérénité.</p>
          </div>

          <div className="footer-col">
            <h4>Liens utiles</h4>
            <ul className="footer-links">
              <li><Link to="/">Accueil</Link></li>
              <li><Link to="/annonces">Annonces</Link></li>
              <li><Link to="/recherches">Biens recherchés</Link></li>
              <li><Link to="/partenaire">Publier un bien</Link></li>
              <li><Link to={user != null ? '/espace' : '/connexion'}>{user != null ? 'Mon espace' : 'Connexion'}</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Informations légales</h4>
            <ul className="footer-links">
              <li><Link to="/inscription">Conditions d’utilisation</Link></li>
              <li><Link to="/inscription">Politique de confidentialité</Link></li>
              <li><Link to="/annonces">Règles de modération</Link></li>
              <li><Link to="/recherches">Mentions légales</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <ul className="footer-contact">
              <li><MessageCircle size={16} /> <span>+229 01 67 46 45 89</span></li>
              <li><Phone size={16} /> <span>+229 01 67 46 45 89</span></li>
              <li><Mail size={16} /> <a href="mailto:contact@domora.com">contact@domora.com</a></li>
              <li><MapPin size={16} /> <span>Cotonou &amp; Abomey-Calavi</span></li>
            </ul>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© {CURRENT_YEAR} Domora . Tous droits réservés</span>
          <button
            type="button"
            className="footer-scroll-top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Défiler vers le haut
          </button>
          <button
            type="button"
            className="footer-cookies"
            onClick={() => window.alert('Préférences de cookies : seuls les cookies essentiels de session sont utilisés.')}
          >
            Gérer mes cookies
          </button>
        </div>
      </footer>
    </div>
  )
}
