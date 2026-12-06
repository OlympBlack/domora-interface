import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle, Bath, BedDouble, Building2, CalendarDays, CheckCircle2, CreditCard, Eye, Flag, Heart,
  MapPin, Ruler, ShieldCheck,
} from 'lucide-react'
import { ListingCard } from '../components/ListingCard'
import { MapView } from '../components/MapView'
import { StatusBadge } from '../components/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { api, errorMessage } from '../lib/api'
import { formatDate, formatNumber, formatPrice, kindLabel, propertyLabel, statusLabel } from '../lib/format'
import type { Listing, Paginated } from '../types'

type DetailResponse = { listing: Listing; similar: Listing[] }

export function ListingDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [detail, setDetail] = useState<DetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [favorite, setFavorite] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [showReportForm, setShowReportForm] = useState(false)
  const [reportSent, setReportSent] = useState(false)
  const [interestPercentage, setInterestPercentage] = useState(5)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [activeAction, setActiveAction] = useState<'interest' | 'visit' | null>(null)

  useEffect(() => {
    if (id === undefined) {
      return
    }

    const controller = new AbortController()
    setLoading(true)

    api<DetailResponse>(`/listings/${id}`, { signal: controller.signal })
      .then((response) => {
        setDetail(response)
        setActiveImage(0)
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(errorMessage(loadError))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [id])

  useEffect(() => {
    if (user === null || id === undefined) {
      setFavorite(false)
      return
    }

    api<Paginated<Listing>>('/me/favorites?per_page=50')
      .then((response) => setFavorite(response.data.some((listing) => listing.id === Number(id))))
      .catch(() => setFavorite(false))
  }, [user, id])

  async function toggleFavorite(): Promise<void> {
    if (user === null) {
      navigate('/connexion')
      return
    }

    if (id === undefined) {
      return
    }

    try {
      if (favorite) {
        await api(`/me/favorites/${id}`, { method: 'DELETE' })
        setFavorite(false)
      } else {
        await api(`/me/favorites/${id}`, { method: 'POST' })
        setFavorite(true)
      }
    } catch (favoriteError) {
      setActionError(errorMessage(favoriteError))
    }
  }

  async function initiateInterestPayment(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (id === undefined) {
      return
    }

    const form = event.currentTarget
    const data = new FormData(form)
    const note = String(data.get('note') ?? '')
    setActionError('')
    setActionMessage('')
    setPaymentLoading(true)

    try {
      const response = await api<{ payment_url: string; transaction_id: string; guaranteed_amount: number }>(
        `/listings/${id}/interests/initiate-payment`,
        {
          method: 'POST',
          body: {
            note,
            percentage: interestPercentage,
          },
        },
      )

      sessionStorage.setItem(
        'domora_pending_interest',
        JSON.stringify({
          listingId: Number(id),
          percentage: interestPercentage,
          note,
        }),
      )

      window.location.href = response.payment_url
    } catch (submitError) {
      setActionError(errorMessage(submitError))
      setPaymentLoading(false)
    }
  }

  async function submitVisit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setActionError('')
    setActionMessage('')

    try {
      await api(`/listings/${id}/visits`, {
        method: 'POST',
        body: {
          scheduled_at: String(data.get('scheduled_at') ?? ''),
          message: String(data.get('message') ?? ''),
        },
      })
      form.reset()
      setActiveAction(null)
      setActionMessage('Votre demande de visite a été envoyée.')
    } catch (submitError) {
      setActionError(errorMessage(submitError))
    }
  }

  async function submitReport(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setActionError('')

    try {
      await api('/reports', {
        method: 'POST',
        body: {
          reportable_type: 'listing',
          reportable_id: Number(id),
          reason: String(data.get('reason') ?? ''),
          details: String(data.get('details') ?? ''),
        },
      })
      setReportSent(true)
      setShowReportForm(false)
    } catch (reportError) {
      setActionError(errorMessage(reportError))
    }
  }

  if (loading) {
    return <div className="container page-state">Chargement de l'annonce…</div>
  }

  if (detail === null) {
    return <div className="container alert alert-error">{error === '' ? 'Annonce introuvable.' : error}</div>
  }

  const listing = detail.listing
  const property = listing.property
  const images = listing.media ?? []
  const mainImage = images[activeImage]?.url
  const propertyFeatures = property?.features ?? []
  const isUnavailable = listing.availability === 'unavailable'

  return (
    <div className="container page-content">
      <div className="breadcrumb">
        <Link to="/">Accueil</Link> / <Link to="/annonces">Annonces</Link> / <span>{listing.city}</span>
      </div>

      <div className="detail-heading">
        <div>
          <div className="badge-row">
            <span className="kind-badge">{kindLabel(listing.kind)}</span>
            {property != null && <span className="property-type">{propertyLabel(property.property_type)}</span>}
            <StatusBadge status={listing.status} />
          </div>
          <h1>{listing.title}</h1>
          <p className="listing-location"><MapPin size={16} /> {listing.city}, Maroc · {statusLabel(listing.availability)}</p>

          {/* Availability indicator */}
          {listing.is_available_immediately ? (
            <p className="availability-badge availability-immediate">
              <CheckCircle2 size={16} /> Disponible immédiatement
            </p>
          ) : listing.available_from != null ? (
            <p className="availability-badge availability-from">
              <CalendarDays size={16} /> Disponible à partir du {formatDate(listing.available_from)}
            </p>
          ) : null}
        </div>
        <div className="detail-actions">
          <strong className="detail-price">{formatPrice(listing.price)}{listing.kind === 'rent' ? ' /mois' : ''}</strong>
          <button className={`btn ${favorite ? 'btn-primary' : 'btn-ghost'}`} type="button" onClick={() => void toggleFavorite()}>
            <Heart size={17} fill={favorite ? 'currentColor' : 'none'} /> {favorite ? 'En favori' : 'Ajouter aux favoris'}
          </button>
        </div>
      </div>

      {/* Unavailability warning */}
      {isUnavailable && (
        <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <AlertTriangle size={18} />
          <strong>Bien indisponible</strong> — Ce bien n'est actuellement pas disponible. Les demandes de réservation et de visite sont désactivées.
        </div>
      )}

      <div className="detail-layout">
        <div className="detail-main">
          <div className="gallery">
            <div className="gallery-main">
              {mainImage !== undefined ? <img src={mainImage} alt={listing.title} /> : <div className="image-fallback"><Building2 size={48} /></div>}
            </div>
            {images.length > 1 && (
              <div className="gallery-thumbs">
                {images.map((image, index) => (
                  <button key={image.id} type="button" className={index === activeImage ? 'active' : ''} onClick={() => setActiveImage(index)}>
                    <img src={image.url} alt={`${listing.title} ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className="panel">
            <div className="panel-heading">
              <h2>Caractéristiques</h2>
              {property?.certification_status === 'certified' && <span className="certified"><ShieldCheck size={16} /> Bien certifié</span>}
            </div>
            <div className="feature-grid">
              <div><Ruler size={20} /><span>Surface</span><strong>{property == null ? '—' : `${formatNumber(property.surface)} m²`}</strong></div>
              <div><BedDouble size={20} /><span>Pièces</span><strong>{property?.rooms ?? '—'}</strong></div>
              <div><Bath size={20} /><span>Salles de bain</span><strong>{property?.bathrooms ?? '—'}</strong></div>
              <div><CalendarDays size={20} /><span>Disponibilité</span><strong>{listing.is_available_immediately ? 'Immédiate' : formatDate(listing.available_from)}</strong></div>
            </div>
            {propertyFeatures.length > 0 && (
              <div className="feature-tags">
                {propertyFeatures.map((feature) => <span key={feature}>{feature}</span>)}
              </div>
            )}
          </section>

          <section className="panel">
            <h2>Description</h2>
            <p className="description-text">{listing.description}</p>
            {property?.address != null && <p className="muted"><MapPin size={15} /> {property.address}{property.neighborhood == null ? '' : `, ${property.neighborhood}`}</p>}
          </section>

          <section className="panel">
            <h2>Localisation</h2>
            <MapView latitude={property?.latitude} longitude={property?.longitude} />
          </section>

          {listing.partner != null && (
            <section className="panel partner-panel">
              <div className="partner-avatar">
                {listing.partner.avatar !== null ? <img src={listing.partner.avatar} alt={listing.partner.name} /> : <Building2 size={28} />}
              </div>
              <div>
                <h3>{listing.partner.company_name ?? listing.partner.name}</h3>
                <p className="muted">Membre depuis {formatDate(listing.partner.member_since)} · {listing.partner.city ?? 'Domora'}</p>
                <p className="muted">Mise en relation sécurisée assurée par l'équipe Domora.</p>
              </div>
            </section>
          )}

          {/* Report button */}
          {user !== null && (
            <section className="panel">
              {reportSent ? (
                <p className="alert alert-success"><CheckCircle2 size={16} /> Signalement envoyé. Merci de votre vigilance.</p>
              ) : (
                <>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    style={{ color: 'var(--color-danger, #dc2626)' }}
                    onClick={() => setShowReportForm(!showReportForm)}
                  >
                    <Flag size={16} /> Signaler cette annonce
                  </button>
                  {showReportForm && (
                    <form className="stack-form" style={{ marginTop: '1rem' }} onSubmit={(event) => void submitReport(event)}>
                      <label>Motif
                        <select name="reason" required>
                          <option value="">— Choisir un motif —</option>
                          <option value="frauduleux">Annonce frauduleuse</option>
                          <option value="prix_erroné">Prix erroné</option>
                          <option value="indisponible">Bien indisponible</option>
                          <option value="autre">Autre</option>
                        </select>
                      </label>
                      <label>Détails<textarea name="details" rows={3} placeholder="Précisez votre signalement…" /></label>
                      <div className="button-row">
                        <button className="btn btn-danger" type="submit">Envoyer le signalement</button>
                        <button className="btn btn-ghost" type="button" onClick={() => setShowReportForm(false)}>Annuler</button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </section>
          )}
        </div>

        <aside className="detail-sidebar">
          <section className="panel sticky-panel">
            <h2>Passer à l’action</h2>
            {actionError !== '' && <div className="alert alert-error">{actionError}</div>}
            {actionMessage !== '' && <div className="alert alert-success"><CheckCircle2 size={16} /> {actionMessage}</div>}

            {isUnavailable ? (
              <p className="muted"><AlertTriangle size={16} /> Actions désactivées — bien indisponible.</p>
            ) : (
              <div className="stack-form">
                <button
                  type="button"
                  className={`btn ${activeAction === 'interest' ? 'btn-primary' : 'btn-primary'} btn-block`}
                  onClick={() => {
                    if (user === null) {
                      navigate('/connexion')
                      return
                    }
                    setActiveAction(activeAction === 'interest' ? null : 'interest')
                  }}
                >
                  <CreditCard size={16} /> Émettre un intérêt
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={() => {
                    if (user === null) {
                      navigate('/connexion')
                      return
                    }
                    setActiveAction(activeAction === 'visit' ? null : 'visit')
                  }}
                >
                  <CalendarDays size={16} /> Demander un rendez-vous
                </button>
                {user === null && (
                  <small className="muted">Connectez-vous pour réserver ce bien ou demander une visite.</small>
                )}
              </div>
            )}

            {!isUnavailable && user !== null && activeAction === 'interest' && (
              <form className="stack-form" style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--line)' }} onSubmit={(event) => void initiateInterestPayment(event)}>
                <h3>Émettre un intérêt</h3>
                <label>
                  Pourcentage de garantie (%)
                  <input
                    name="percentage"
                    type="number"
                    min="1"
                    max="100"
                    value={interestPercentage}
                    onChange={(event) => {
                      const val = Number(event.target.value)
                      setInterestPercentage(Number.isFinite(val) ? Math.min(100, Math.max(1, val)) : 5)
                    }}
                    required
                  />
                </label>
                <div className="muted" style={{ fontWeight: 600 }}>
                  Montant de réservation : {formatNumber(Math.round((Number(listing.price) * interestPercentage) / 100))} XOF
                </div>
                <label>Note<textarea name="note" rows={3} placeholder="Précisez votre projet…" /></label>
                <div className="button-row">
                  <button className="btn btn-primary btn-block" type="submit" disabled={paymentLoading}>
                    <CreditCard size={16} /> {paymentLoading ? 'Redirection vers FedaPay…' : 'Payer la réservation (FedaPay)'}
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => setActiveAction(null)}>Fermer</button>
                </div>
                <small>Le versement de garantie sécurise le bien et déclenche l'accompagnement Domora.</small>
              </form>
            )}

            {!isUnavailable && user !== null && activeAction === 'visit' && (
              <form className="stack-form" style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--line)' }} onSubmit={(event) => void submitVisit(event)}>
                <h3>Demander un rendez-vous</h3>
                <label>Date et heure<input name="scheduled_at" type="datetime-local" required /></label>
                <label>Message<textarea name="message" rows={2} placeholder="Informations complémentaires…" /></label>
                <div className="button-row">
                  <button className="btn btn-secondary btn-block" type="submit">Envoyer la demande</button>
                  <button className="btn btn-ghost" type="button" onClick={() => setActiveAction(null)}>Fermer</button>
                </div>
              </form>
            )}
          </section>

          <section className="panel muted-panel">
            <div className="detail-meta"><Eye size={16} /> {formatNumber(listing.views_count)} vues</div>
            <div className="detail-meta"><CalendarDays size={16} /> Publiée le {formatDate(listing.published_at)}</div>
            <div className="detail-meta"><ShieldCheck size={16} /> Annonce suivie par Domora</div>
          </section>
        </aside>
      </div>

      {detail.similar.length > 0 && (
        <section className="section">
          <div className="section-heading"><h2>Annonces similaires</h2></div>
          <div className="listing-grid">
            {detail.similar.map((similar) => <ListingCard key={similar.id} listing={similar} />)}
          </div>
        </section>
      )}
    </div>
  )
}
