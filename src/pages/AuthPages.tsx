import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import type { RegisterPayload } from '../context/authContext'
import { errorMessage } from '../lib/api'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setLoading(true)

    try {
      await login(String(data.get('email') ?? ''), String(data.get('password') ?? ''))
      navigate('/espace')
    } catch (loginError) {
      setError(errorMessage(loginError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="eyebrow">Espace membre</span>
        <h1>Connexion</h1>
        <p>Accédez à vos annonces, favoris, demandes et notifications.</p>
        {error !== '' && <div className="alert alert-error">{error}</div>}
        <form className="stack-form" onSubmit={(event) => void handleSubmit(event)}>
          <label>Adresse e-mail<div className="input-icon"><Mail size={16} /><input name="email" type="email" required autoComplete="email" /></div></label>
          <label>Mot de passe<div className="input-icon"><LockKeyhole size={16} /><input name="password" type="password" required autoComplete="current-password" /></div></label>
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</button>
        </form>
        <p className="auth-foot">Pas encore de compte ? <Link to="/inscription">Créer un compte</Link></p>
      </div>
      <div className="auth-aside">
        <ShieldCheck size={30} />
        <h2>Un espace pensé pour la confiance.</h2>
        <p>Modération des annonces, coordonnées protégées et suivi complet de vos échanges.</p>
      </div>
    </div>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [partnerType, setPartnerType] = useState<'individual' | 'professional'>('individual')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setLoading(true)

    const payload: RegisterPayload = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? ''),
      password: String(data.get('password') ?? ''),
      password_confirmation: String(data.get('password_confirmation') ?? ''),
      partner_type: partnerType,
      consent: data.get('consent') !== null,
      show_phone: data.get('show_phone') !== null,
      show_email: data.get('show_email') !== null,
      company_name: partnerType === 'professional' ? String(data.get('company_name') ?? '') : undefined,
      registration_number: partnerType === 'professional' ? String(data.get('registration_number') ?? '') : undefined,
      professional_document: partnerType === 'professional' ? data.get('professional_document') as File | null : null,
    }

    try {
      const token = await register(payload)
      navigate(token === null ? '/connexion' : `/verifier?token=${encodeURIComponent(token)}`)
    } catch (registerError) {
      setError(errorMessage(registerError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page auth-page-wide">
      <div className="auth-card">
        <span className="eyebrow">Rejoindre Domora</span>
        <h1>Créer un compte</h1>
        <p>Particulier ou professionnel, publiez et gérez vos biens en toute simplicité.</p>
        {error !== '' && <div className="alert alert-error">{error}</div>}
        <form className="stack-form" onSubmit={(event) => void handleSubmit(event)}>
          <label>Nom complet<div className="input-icon"><UserRound size={16} /><input name="name" required /></div></label>
          <label>Adresse e-mail<div className="input-icon"><Mail size={16} /><input name="email" type="email" required /></div></label>
          <label>Téléphone<input name="phone" required /></label>
          <div className="form-row">
            <label>Mot de passe<input name="password" type="password" minLength={8} required /></label>
            <label>Confirmation<input name="password_confirmation" type="password" minLength={8} required /></label>
          </div>
          <label>Type de compte
            <select value={partnerType} onChange={(event) => setPartnerType(event.target.value as 'individual' | 'professional')}>
              <option value="individual">Particulier</option>
              <option value="professional">Professionnel</option>
            </select>
          </label>
          {partnerType === 'professional' && (
            <>
              <label>Nom de la société<input name="company_name" required /></label>
              <label>Numéro d’immatriculation<input name="registration_number" required /></label>
              <label>Justificatif professionnel<input name="professional_document" type="file" accept=".pdf,.png,.jpg,.jpeg" required /></label>
            </>
          )}
          <div className="checkbox-stack">
            <label className="checkbox-field"><input name="consent" type="checkbox" required /> J’accepte les conditions générales et la politique de confidentialité.</label>
            <label className="checkbox-field"><input name="show_phone" type="checkbox" defaultChecked /> Afficher mon numéro sur mes annonces</label>
            <label className="checkbox-field"><input name="show_email" type="checkbox" /> Afficher mon e-mail sur mes annonces</label>
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? 'Création…' : 'Créer mon compte'}</button>
        </form>
        <p className="auth-foot">Déjà inscrit ? <Link to="/connexion">Se connecter</Link></p>
      </div>
      <div className="auth-aside">
        <ShieldCheck size={30} />
        <h2>Vos données restent maîtrisées.</h2>
        <p>Vous décidez de la visibilité de vos coordonnées et pouvez supprimer votre compte à tout moment.</p>
      </div>
    </div>
  )
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const { verifyEmail } = useAuth()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Vérification de votre adresse e-mail…')
  const started = useRef(false)
  const token = searchParams.get('token') ?? ''

  useEffect(() => {
    if (started.current) {
      return
    }

    started.current = true

    if (token === '') {
      setStatus('error')
      setMessage('Lien de vérification invalide.')
      return
    }

    verifyEmail(token)
      .then(() => {
        setStatus('success')
        setMessage('Votre adresse e-mail est vérifiée. Vous pouvez maintenant vous connecter.')
      })
      .catch((verifyError: unknown) => {
        setStatus('error')
        setMessage(errorMessage(verifyError))
      })
  }, [token, verifyEmail])

  return (
    <div className="auth-page">
      <div className="auth-card auth-result">
        {status === 'success' ? <CheckCircle2 size={42} className="success-icon" /> : <Mail size={42} />}
        <h1>Vérification</h1>
        <p>{message}</p>
        <Link className="btn btn-primary" to="/connexion">Aller à la connexion</Link>
      </div>
    </div>
  )
}
