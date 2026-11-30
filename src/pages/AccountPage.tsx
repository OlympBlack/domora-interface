import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell, BookOpen, Building2, CheckCircle2, Heart, Search, ShieldCheck, Trash2, UserRound,
} from 'lucide-react'
import { ListingCard } from '../components/ListingCard'
import { StatusBadge } from '../components/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { api, errorMessage } from '../lib/api'
import { formatDate, formatDateTime, formatPrice } from '../lib/format'
import type {
  AppNotification, Favorite, Interest, Listing, Paginated, Property, Recommendation, SavedSearch, User, Visit,
} from '../types'

type Tab = 'profile' | 'listings' | 'properties' | 'favorites' | 'alerts' | 'interests' | 'visits' | 'notifications' | 'recommendations' | 'privacy'

export function AccountPage() {
  const { user, refresh } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('profile')
  const [profile] = useState<User | null>(user)
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])
  const [interests, setInterests] = useState<Interest[]>([])
  const [visits, setVisits] = useState<Visit[]>([])
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  // My listings
  const [myListings, setMyListings] = useState<Listing[]>([])
  const [showCreateListing, setShowCreateListing] = useState(false)
  const [editingListing, setEditingListing] = useState<Listing | null>(null)
  const [listingAvailFrom, setListingAvailFrom] = useState(false)
  // My properties
  const [myProperties, setMyProperties] = useState<Property[]>([])
  const [showCreateProperty, setShowCreateProperty] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (user === null) {
      return
    }

    Promise.all([
      api<Paginated<Favorite>>('/me/favorites?per_page=50'),
      api<Paginated<SavedSearch>>('/me/saved-searches?per_page=50'),
      api<Paginated<Interest>>('/me/interests?per_page=50'),
      api<Paginated<Visit>>('/me/visits?per_page=50'),
      api<Paginated<AppNotification>>('/me/notifications?per_page=50'),
      api<Paginated<Recommendation>>('/me/recommendations?per_page=50'),
      api<Paginated<Listing>>('/me/listings?per_page=50'),
      api<Paginated<Property>>('/me/properties?per_page=50'),
    ])
      .then(([favRes, searchRes, intRes, visitRes, notifRes, recRes, listRes, propRes]) => {
        setFavorites(favRes.data)
        setSavedSearches(searchRes.data)
        setInterests(intRes.data)
        setVisits(visitRes.data)
        setNotifications(notifRes.data)
        setRecommendations(recRes.data)
        setMyListings(listRes.data)
        setMyProperties(propRes.data)
      })
      .catch((loadError: unknown) => setError(errorMessage(loadError)))
  }, [user])

  async function updateProfile(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setMessage('')

    try {
      await api('/me', {
        method: 'PUT',
        body: {
          name: String(data.get('name') ?? ''),
          phone: String(data.get('phone') ?? ''),
          city: String(data.get('city') ?? ''),
          address: String(data.get('address') ?? ''),
          bio: String(data.get('bio') ?? ''),
          show_phone: data.get('show_phone') !== null,
          show_email: data.get('show_email') !== null,
        },
      })
      await refresh()
      setMessage('Profil mis à jour avec succès.')
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')

    try {
      await api('/me', {
        method: 'DELETE',
        body: {
          password: String(data.get('password') ?? ''),
          listings_action: String(data.get('listings_action') ?? 'archive'),
        },
      })
      navigate('/')
    } catch (deleteError) {
      setError(errorMessage(deleteError))
    }
  }

  async function saveSearch(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')

    const criteria: Record<string, string> = {}

    for (const key of ['city', 'kind', 'property_type', 'min_price', 'max_price', 'min_surface', 'rooms']) {
      const value = String(data.get(key) ?? '').trim()

      if (value !== '') {
        criteria[key] = value
      }
    }

    try {
      const created = await api<{ data: SavedSearch }>('/me/saved-searches', {
        method: 'POST',
        body: {
          name: String(data.get('name') ?? 'Ma recherche'),
          criteria,
          alerts_enabled: data.get('alerts_enabled') !== null,
        },
      })
      setSavedSearches([created.data, ...savedSearches])
      event.currentTarget.reset()
      setMessage('Alerte de recherche créée.')
    } catch (saveError) {
      setError(errorMessage(saveError))
    }
  }

  async function recommend(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')

    try {
      const created = await api<{ data: Recommendation }>('/recommendations', {
        method: 'POST',
        body: {
          name: String(data.get('name') ?? ''),
          email: String(data.get('email') ?? ''),
          phone: String(data.get('phone') ?? ''),
          description: String(data.get('description') ?? ''),
        },
      })
      setRecommendations([created.data, ...recommendations])
      event.currentTarget.reset()
      setMessage('Recommandation envoyée à l\u2019équipe Domora.')
    } catch (recommendError) {
      setError(errorMessage(recommendError))
    }
  }

  async function markRead(notification: AppNotification): Promise<void> {
    try {
      await api(`/me/notifications/${notification.id}`, { method: 'PATCH', body: { read: true } })
      setNotifications(notifications.map((item) => item.id === notification.id ? { ...item, read_at: new Date().toISOString() } : item))
    } catch (readError) {
      setError(errorMessage(readError))
    }
  }

  async function removeSavedSearch(id: number): Promise<void> {
    await api(`/me/saved-searches/${id}`, { method: 'DELETE' })
    setSavedSearches(savedSearches.filter((item) => item.id !== id))
  }

  async function cancelInterest(id: number): Promise<void> {
    await api(`/me/interests/${id}`, { method: 'DELETE' })
    setInterests(interests.filter((item) => item.id !== id))
  }

  // ── My Listings ────────────────────────────────────────────────────────────

  async function createListing(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError('')
    const data = new FormData(event.currentTarget)

    try {
      const res = await api<{ data: Listing }>('/me/listings', { method: 'POST', body: data })
      setMyListings([res.data, ...myListings])
      setShowCreateListing(false)
      event.currentTarget.reset()
      setMessage('Annonce créée avec succès.')
    } catch (createError) {
      setError(errorMessage(createError))
    }
  }

  async function updateListing(event: FormEvent<HTMLFormElement>, listing: Listing): Promise<void> {
    event.preventDefault()
    setError('')
    const data = new FormData(event.currentTarget)

    try {
      const res = await api<{ data: Listing }>(`/me/listings/${listing.id}`, {
        method: 'PUT',
        body: {
          title: String(data.get('title') ?? ''),
          description: String(data.get('description') ?? ''),
          price: String(data.get('price') ?? ''),
          availability: data.get('availability') !== null ? 'available' : 'unavailable',
        },
      })
      setMyListings(myListings.map((l) => l.id === listing.id ? res.data : l))
      setEditingListing(null)
      setMessage('Annonce mise à jour.')
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function changeListingAvailability(id: number, availability: 'available' | 'unavailable'): Promise<void> {
    setError('')

    try {
      await api(`/me/listings/${id}/status`, { method: 'POST', body: { availability } })
      setMyListings(myListings.map((l) => l.id === id ? { ...l, availability } : l))
      setMessage('Disponibilité mise à jour.')
    } catch (changeError) {
      setError(errorMessage(changeError))
    }
  }

  async function republishListing(id: number): Promise<void> {
    setError('')

    try {
      await api(`/me/listings/${id}/republish`, { method: 'POST' })
      setMyListings(myListings.map((l) => l.id === id ? { ...l, status: 'pending' } : l))
      setMessage('Annonce republiée et soumise à modération.')
    } catch (republishError) {
      setError(errorMessage(republishError))
    }
  }

  // ── My Properties ──────────────────────────────────────────────────────────

  async function createProperty(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError('')
    const data = new FormData(event.currentTarget)

    try {
      const res = await api<{ data: Property }>('/me/properties', {
        method: 'POST',
        body: {
          property_type: String(data.get('property_type') ?? ''),
          address: String(data.get('address') ?? ''),
          city: String(data.get('city') ?? ''),
          neighborhood: String(data.get('neighborhood') ?? ''),
          surface: String(data.get('surface') ?? ''),
          rooms: Number(data.get('rooms') ?? 0),
          bedrooms: Number(data.get('bedrooms') ?? 0),
          bathrooms: Number(data.get('bathrooms') ?? 0),
          request_certification: data.get('request_certification') !== null,
        },
      })
      setMyProperties([res.data, ...myProperties])
      setShowCreateProperty(false)
      event.currentTarget.reset()
      setMessage('Bien ajouté avec succès.')
    } catch (createError) {
      setError(errorMessage(createError))
    }
  }

  async function requestCertification(id: number): Promise<void> {
    setError('')

    try {
      await api(`/me/properties/${id}/certification`, { method: 'POST' })
      setMyProperties(myProperties.map((p) => p.id === id ? { ...p, certification_status: 'pending' } : p))
      setMessage('Demande de certification envoyée.')
    } catch (certError) {
      setError(errorMessage(certError))
    }
  }

  // ── Visits ─────────────────────────────────────────────────────────────────

  async function updateVisit(id: number, status: 'confirmed' | 'refused' | 'cancelled'): Promise<void> {
    setError('')

    try {
      await api(`/me/visits/${id}`, { method: 'PATCH', body: { status } })
      setVisits(visits.map((v) => v.id === id ? { ...v, status } : v))
      setMessage('Statut de visite mis à jour.')
    } catch (visitError) {
      setError(errorMessage(visitError))
    }
  }

  const tabs: { key: Tab; label: string; icon: typeof UserRound }[] = [
    { key: 'profile', label: 'Profil', icon: UserRound },
    { key: 'listings', label: `Mes annonces (${myListings.length})`, icon: BookOpen },
    { key: 'properties', label: `Mes biens (${myProperties.length})`, icon: Building2 },
    { key: 'favorites', label: `Favoris (${favorites.length})`, icon: Heart },
    { key: 'alerts', label: `Alertes (${savedSearches.length})`, icon: Search },
    { key: 'interests', label: `Intérêts (${interests.length})`, icon: ShieldCheck },
    { key: 'visits', label: `Visites (${visits.length})`, icon: CheckCircle2 },
    { key: 'notifications', label: `Notifications (${notifications.length})`, icon: Bell },
    { key: 'recommendations', label: 'Recommandations', icon: ShieldCheck },
    { key: 'privacy', label: 'Confidentialité', icon: Trash2 },
  ]

  return (
    <div className="container page-content">
      <div className="page-heading">
        <span className="eyebrow">Espace personnel</span>
        <h1>Bonjour {user?.name ?? ''}</h1>
        <p>Gérez votre profil et suivez toutes vos activités Domora.</p>
      </div>

      {error !== '' && <div className="alert alert-error">{error}</div>}
      {message !== '' && <div className="alert alert-success">{message}</div>}

      <div className="dashboard-tabs">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && profile != null && (
        <div className="panel">
          <h2>Informations personnelles</h2>
          <form className="stack-form form-two-columns" onSubmit={(event) => void updateProfile(event)}>
            <label>Nom<input name="name" defaultValue={profile.name} required /></label>
            <label>Téléphone<input name="phone" defaultValue={profile.phone ?? ''} /></label>
            <label>Ville<input name="city" defaultValue={profile.city ?? ''} /></label>
            <label>Adresse<input name="address" defaultValue={profile.address ?? ''} /></label>
            <label className="full-width">Bio<textarea name="bio" rows={3} maxLength={255} defaultValue={profile.bio ?? ''} /></label>
            <label className="checkbox-field"><input name="show_phone" type="checkbox" defaultChecked={profile.show_phone} /> Afficher mon téléphone</label>
            <label className="checkbox-field"><input name="show_email" type="checkbox" defaultChecked={profile.show_email} /> Afficher mon e-mail</label>
            <button className="btn btn-primary" type="submit">Enregistrer les modifications</button>
          </form>
          {profile.partner_type === 'professional' && (
            <div className="info-strip">
              <ShieldCheck size={18} />
              Statut professionnel : <StatusBadge status={profile.professional_status} />
              {profile.professional_status !== 'approved' && <span>Votre dossier est en cours d'examen.</span>}
            </div>
          )}
        </div>
      )}

      {/* ── Mes annonces ─────────────────────────────────────────────────────── */}
      {tab === 'listings' && (
        <div className="panel">
          <div className="panel-heading">
            <h2>Mes annonces</h2>
            <button className="btn btn-primary" type="button" onClick={() => setShowCreateListing(!showCreateListing)}>
              {showCreateListing ? 'Annuler' : '+ Publier une annonce'}
            </button>
          </div>

          {showCreateListing && (
            <form className="stack-form form-two-columns panel" onSubmit={(event) => void createListing(event)}>
              <h3 className="full-width">Nouvelle annonce</h3>
              <label>Type<select name="kind"><option value="sale">Vente</option><option value="rent">Location</option></select></label>
              <label>Titre<input name="title" required /></label>
              <label className="full-width">Description<textarea name="description" rows={3} required /></label>
              <label>Prix (MAD)<input name="price" type="number" min="0" required /></label>
              <label>Ville<input name="city" required /></label>
              <label>Type de bien
                <select name="property_type">
                  <option value="apartment">Appartement</option>
                  <option value="house">Maison</option>
                  <option value="land">Terrain</option>
                  <option value="commercial">Commercial</option>
                  <option value="villa">Villa</option>
                </select>
              </label>
              <label>Adresse<input name="address" /></label>
              <label>Surface (m²)<input name="surface" type="number" min="0" /></label>
              <label>Pièces<input name="rooms" type="number" min="0" /></label>
              <label>Chambres<input name="bedrooms" type="number" min="0" /></label>
              <label>Salles de bain<input name="bathrooms" type="number" min="0" /></label>
              <label className="checkbox-field full-width">
                <input name="is_available_immediately" type="checkbox" defaultChecked onChange={(e) => setListingAvailFrom(!e.target.checked)} />
                {' '}Disponible immédiatement
              </label>
              {listingAvailFrom && (
                <label className="full-width">Date de disponibilité<input name="available_from" type="date" /></label>
              )}
              <label className="full-width">Photos<input name="photos[]" type="file" multiple accept="image/*" /></label>
              <label className="checkbox-field full-width">
                <input name="submit_now" type="checkbox" defaultChecked /> Soumettre à la modération (sinon : brouillon)
              </label>
              <button className="btn btn-primary" type="submit">Créer l'annonce</button>
            </form>
          )}

          {myListings.length === 0 ? <p className="muted">Vous n'avez publié aucune annonce.</p> : (
            <div className="list-stack">
              {myListings.map((listing) => (
                <div key={listing.id} className="list-row">
                  {editingListing?.id === listing.id ? (
                    <form className="stack-form" style={{ flex: 1 }} onSubmit={(event) => void updateListing(event, listing)}>
                      <label>Titre<input name="title" defaultValue={listing.title} required /></label>
                      <label>Description<textarea name="description" rows={2} defaultValue={listing.description} /></label>
                      <label>Prix<input name="price" type="number" defaultValue={String(listing.price)} /></label>
                      <label className="checkbox-field"><input name="availability" type="checkbox" defaultChecked={listing.availability === 'available'} /> Disponible</label>
                      <div className="button-row">
                        <button className="btn btn-primary" type="submit">Enregistrer</button>
                        <button className="btn btn-ghost" type="button" onClick={() => setEditingListing(null)}>Annuler</button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div style={{ flex: 1 }}>
                        <strong>{listing.title}</strong>
                        <p className="muted">{listing.city} · {listing.price} MAD · créée le {formatDate(listing.created_at)}</p>
                      </div>
                      <div className="list-actions">
                        <StatusBadge status={listing.status} />
                        <StatusBadge status={listing.availability} />
                        <button className="btn btn-ghost" type="button" onClick={() => setEditingListing(listing)}>Modifier</button>
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => void changeListingAvailability(listing.id, listing.availability === 'available' ? 'unavailable' : 'available')}
                        >
                          Changer disponibilité
                        </button>
                        {listing.status === 'expired' && (
                          <button className="btn btn-secondary" type="button" onClick={() => void republishListing(listing.id)}>Republier</button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Mes biens ────────────────────────────────────────────────────────── */}
      {tab === 'properties' && (
        <div className="panel">
          <div className="panel-heading">
            <h2>Mes biens</h2>
            <button className="btn btn-primary" type="button" onClick={() => setShowCreateProperty(!showCreateProperty)}>
              {showCreateProperty ? 'Annuler' : '+ Ajouter un bien'}
            </button>
          </div>

          {showCreateProperty && (
            <form className="stack-form form-two-columns panel" onSubmit={(event) => void createProperty(event)}>
              <h3 className="full-width">Nouveau bien</h3>
              <label>Type de bien
                <select name="property_type" required>
                  <option value="apartment">Appartement</option>
                  <option value="house">Maison</option>
                  <option value="villa">Villa</option>
                  <option value="land">Terrain</option>
                  <option value="commercial">Commercial</option>
                </select>
              </label>
              <label>Adresse<input name="address" required /></label>
              <label>Ville<input name="city" required /></label>
              <label>Quartier<input name="neighborhood" /></label>
              <label>Surface (m²)<input name="surface" type="number" min="0" required /></label>
              <label>Pièces<input name="rooms" type="number" min="0" /></label>
              <label>Chambres<input name="bedrooms" type="number" min="0" /></label>
              <label>Salles de bain<input name="bathrooms" type="number" min="0" /></label>
              <label className="checkbox-field full-width">
                <input name="request_certification" type="checkbox" /> Demander la certification immédiatement
              </label>
              <button className="btn btn-primary" type="submit">Ajouter le bien</button>
            </form>
          )}

          {myProperties.length === 0 ? <p className="muted">Vous n'avez aucun bien enregistré.</p> : (
            <div className="list-stack">
              {myProperties.map((property) => (
                <div key={property.id} className="list-row">
                  <div style={{ flex: 1 }}>
                    <strong>{property.property_type} – {property.address}</strong>
                    <p className="muted">{property.city} · {property.surface} m²</p>
                  </div>
                  <div className="list-actions">
                    <StatusBadge status={property.certification_status} />
                    {property.certification_status !== 'certified' && (
                      <button className="btn btn-secondary" type="button" onClick={() => void requestCertification(property.id)}>
                        Demander certification
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="panel">
          {favorites.length === 0 ? <p className="muted">Aucun bien en favori pour le moment.</p> : (
            <div className="listing-grid">{favorites.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div>
          )}
        </div>
      )}

      {tab === 'alerts' && (
        <div className="panel">
          <h2>Créer une alerte</h2>
          <form className="filter-form" onSubmit={(event) => void saveSearch(event)}>
            <input name="name" placeholder="Nom de la recherche" required />
            <input name="city" placeholder="Ville" />
            <select name="kind"><option value="">Vente ou location</option><option value="sale">Vente</option><option value="rent">Location</option></select>
            <input name="min_price" type="number" placeholder="Prix min." />
            <input name="max_price" type="number" placeholder="Prix max." />
            <label className="checkbox-field"><input name="alerts_enabled" type="checkbox" defaultChecked /> Recevoir des alertes</label>
            <button className="btn btn-primary" type="submit">Créer l'alerte</button>
          </form>
          <div className="list-stack">
            {savedSearches.map((search) => (
              <div key={search.id} className="list-row">
                <div><strong>{search.name}</strong><p className="muted">Recherche du {formatDate(search.created_at)}</p></div>
                <button className="btn btn-ghost" type="button" onClick={() => void removeSavedSearch(search.id)}><Trash2 size={15} /> Supprimer</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'interests' && (
        <div className="panel">
          {interests.length === 0 ? <p className="muted">Vous n'avez émis aucun intérêt.</p> : (
            <div className="list-stack">
              {interests.map((interest) => (
                <div key={interest.id} className="list-row">
                  <div>
                    <strong>{interest.listing_title ?? `Annonce #${interest.listing_id}`}</strong>
                    <p className="muted">Garantie {formatPrice(interest.guaranteed_amount)} · {formatDate(interest.created_at)}</p>
                  </div>
                  <div className="list-actions">
                    <StatusBadge status={interest.status} />
                    {interest.status === 'pending' && <button className="btn btn-ghost" type="button" onClick={() => void cancelInterest(interest.id)}>Annuler</button>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Visites améliorées ────────────────────────────────────────────────── */}
      {tab === 'visits' && (
        <div className="panel">
          {visits.length === 0 ? <p className="muted">Aucune visite programmée.</p> : (
            <>
              <h3>Demandes émises</h3>
              <div className="list-stack">
                {visits.filter((v) => v.requester?.id === user?.id).map((visit) => (
                  <div key={visit.id} className="list-row">
                    <div>
                      <strong>{visit.listing_title ?? `Annonce #${visit.listing_id}`}</strong>
                      <p className="muted">{formatDateTime(visit.scheduled_at)}{visit.owner != null ? ` · Propriétaire : ${visit.owner.name}` : ''}</p>
                    </div>
                    <div className="list-actions">
                      <StatusBadge status={visit.status} />
                      {(visit.status === 'confirmed' || visit.status === 'pending') && (
                        <button className="btn btn-ghost" type="button" onClick={() => void updateVisit(visit.id, 'cancelled')}>Annuler</button>
                      )}
                    </div>
                  </div>
                ))}
                {visits.filter((v) => v.requester?.id === user?.id).length === 0 && <p className="muted">Aucune demande émise.</p>}
              </div>

              <h3 style={{ marginTop: '1.5rem' }}>Demandes reçues</h3>
              <div className="list-stack">
                {visits.filter((v) => v.owner?.id === user?.id).map((visit) => (
                  <div key={visit.id} className="list-row">
                    <div>
                      <strong>{visit.listing_title ?? `Annonce #${visit.listing_id}`}</strong>
                      <p className="muted">{formatDateTime(visit.scheduled_at)}{visit.requester != null ? ` · Demandeur : ${visit.requester.name}` : ''}</p>
                    </div>
                    <div className="list-actions">
                      <StatusBadge status={visit.status} />
                      {visit.status === 'pending' && (
                        <>
                          <button className="btn btn-primary" type="button" onClick={() => void updateVisit(visit.id, 'confirmed')}>Confirmer</button>
                          <button className="btn btn-ghost" type="button" onClick={() => void updateVisit(visit.id, 'refused')}>Refuser</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {visits.filter((v) => v.owner?.id === user?.id).length === 0 && <p className="muted">Aucune demande reçue.</p>}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="panel">
          {notifications.length === 0 ? <p className="muted">Aucune notification.</p> : (
            <div className="list-stack">
              {notifications.map((notification) => (
                <div key={notification.id} className={`list-row ${notification.read_at === null ? 'unread' : ''}`}>
                  <div>
                    <strong>{notification.title}</strong>
                    <p>{notification.body}</p>
                    <small className="muted">{formatDateTime(notification.created_at)}</small>
                  </div>
                  {notification.read_at === null && <button className="btn btn-ghost" type="button" onClick={() => void markRead(notification)}>Marquer comme lu</button>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'recommendations' && (
        <div className="panel">
          <h2>Recommander un annonceur</h2>
          <form className="filter-form" onSubmit={(event) => void recommend(event)}>
            <input name="name" placeholder="Nom ou société" required />
            <input name="email" type="email" placeholder="E-mail" required />
            <input name="phone" placeholder="Téléphone" />
            <input name="description" placeholder="Présentation courte" />
            <button className="btn btn-primary" type="submit">Envoyer</button>
          </form>
          <div className="list-stack">
            {recommendations.map((item) => (
              <div key={item.id} className="list-row">
                <div><strong>{item.name}</strong><p className="muted">{item.email}</p></div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'privacy' && (
        <div className="panel">
          <h2>Suppression du compte</h2>
          <p className="muted">Vos données personnelles seront conservées 30 jours avant suppression définitive, conformément à la politique RGPD.</p>
          <form className="stack-form" onSubmit={(event) => void deleteAccount(event)}>
            <label>Mot de passe<input name="password" type="password" required /></label>
            <label>Que faire de vos annonces ?
              <select name="listings_action"><option value="archive">Les archiver</option><option value="delete">Les supprimer définitivement</option></select>
            </label>
            <button className="btn btn-danger" type="submit">Supprimer mon compte</button>
          </form>
        </div>
      )}
    </div>
  )
}
