import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Building2, CheckCircle2, FileText, Plus, ShieldCheck, UploadCloud } from 'lucide-react'
import { ListingCard } from '../components/ListingCard'
import { Pagination } from '../components/Pagination'
import { StatusBadge } from '../components/StatusBadge'
import { api, errorMessage, paginationMeta } from '../lib/api'
import { formatDate } from '../lib/format'
import type { ContactMessage, Listing, Paginated, Property } from '../types'

type Tab = 'listings' | 'publish' | 'properties' | 'contacts'

export function PartnerPage() {
  const [tab, setTab] = useState<Tab>('listings')
  const [listings, setListings] = useState<Paginated<Listing> | null>(null)
  const [properties, setProperties] = useState<Property[]>([])
  const [contacts, setContacts] = useState<ContactMessage[]>([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadData(): Promise<void> {
    try {
      const [listingsResponse, propertiesResponse, contactsResponse] = await Promise.all([
        api<Paginated<Listing>>('/me/listings?per_page=50'),
        api<Paginated<Property>>('/me/properties?per_page=50'),
        api<Paginated<ContactMessage>>('/me/contacts?per_page=50'),
      ])

      setListings(listingsResponse)
      setProperties(propertiesResponse.data)
      setContacts(contactsResponse.data)
    } catch (loadError) {
      setError(errorMessage(loadError))
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  async function publish(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setError('')
    setMessage('')

    if (String(data.get('property_id') ?? '') === '') {
      data.delete('property_id')
    }

    const features = String(data.get('features') ?? '')
      .split(',')
      .map((feature) => feature.trim())
      .filter((feature) => feature !== '')

    data.delete('features')

    for (const feature of features) {
      data.append('features[]', feature)
    }

    data.set('is_available_immediately', data.get('is_available_immediately') !== null ? '1' : '0')
    data.set('submit', data.get('submit') !== null ? '1' : '0')

    try {
      await api('/me/listings', { method: 'POST', body: data })
      form.reset()
      setMessage('Annonce créée. Elle sera visible après modération si vous l’avez soumise.')
      await loadData()
      setTab('listings')
    } catch (publishError) {
      setError(errorMessage(publishError))
    }
  }

  async function changeStatus(listing: Listing, status: string): Promise<void> {
    try {
      await api(`/me/listings/${listing.id}/status`, { method: 'POST', body: { status } })
      await loadData()
    } catch (statusError) {
      setError(errorMessage(statusError))
    }
  }

  async function requestCertification(event: FormEvent<HTMLFormElement>, propertyId: number): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')

    if (data.get('documents') === '') {
      data.delete('documents')
    }

    try {
      await api(`/me/properties/${propertyId}/certification`, { method: 'POST', body: data })
      setMessage('Demande de certification transmise.')
      await loadData()
    } catch (certificationError) {
      setError(errorMessage(certificationError))
    }
  }

  async function updateContactStatus(contactId: number, status: string): Promise<void> {
    try {
      await api(`/me/contacts/${contactId}`, { method: 'PATCH', body: { status } })
      setContacts(contacts.map((contact) => contact.id === contactId ? { ...contact, status } : contact))
    } catch (contactError) {
      setError(errorMessage(contactError))
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'listings', label: `Mes annonces (${listings?.data.length ?? 0})` },
    { key: 'publish', label: 'Publier une annonce' },
    { key: 'properties', label: `Mes biens (${properties.length})` },
    { key: 'contacts', label: `Demandes (${contacts.length})` },
  ]

  return (
    <div className="container page-content">
      <div className="page-heading">
        <span className="eyebrow">Espace partenaire</span>
        <h1>Gérez vos biens et vos annonces</h1>
        <p>Publiez, suivez la modération et répondez aux demandes de vos prospects.</p>
      </div>

      {error !== '' && <div className="alert alert-error">{error}</div>}
      {message !== '' && <div className="alert alert-success">{message}</div>}

      <div className="dashboard-tabs">
        {tabs.map((item) => (
          <button key={item.key} type="button" className={tab === item.key ? 'active' : ''} onClick={() => setTab(item.key)}>{item.label}</button>
        ))}
      </div>

      {tab === 'listings' && (
        <div className="panel">
          {listings === null ? <p className="muted">Chargement…</p> : listings.data.length === 0 ? (
            <div className="empty-state">
              <Building2 size={34} />
              <h3>Aucune annonce</h3>
              <p>Commencez par publier votre premier bien.</p>
              <button className="btn btn-primary" type="button" onClick={() => setTab('publish')}><Plus size={16} /> Publier une annonce</button>
            </div>
          ) : (
            <>
              <div className="listing-grid">
                {listings.data.map((listing) => (
                  <div key={listing.id} className="managed-listing">
                    <ListingCard listing={listing} />
                    <div className="managed-actions">
                      <StatusBadge status={listing.status} />
                      {listing.status === 'published' && (
                        <>
                          <button className="btn btn-ghost" type="button" onClick={() => void changeStatus(listing, 'unavailable')}>Suspendre</button>
                          <button className="btn btn-ghost" type="button" onClick={() => void changeStatus(listing, listing.kind === 'rent' ? 'rented' : 'sold')}>Marquer {listing.kind === 'rent' ? 'loué' : 'vendu'}</button>
                        </>
                      )}
                      {listing.status === 'expired' && <button className="btn btn-secondary" type="button" onClick={() => void changeStatus(listing, 'available')}>Renouveler</button>}
                      {listing.rejection_note !== null && <p className="muted">{listing.rejection_note}</p>}
                    </div>
                  </div>
                ))}
              </div>
              <Pagination meta={paginationMeta(listings)} onPage={() => undefined} />
            </>
          )}
        </div>
      )}

      {tab === 'publish' && (
        <div className="panel">
          <h2>Déposer une nouvelle annonce</h2>
          <form className="stack-form publish-form" onSubmit={(event) => void publish(event)}>
            <label>Bien existant
              <select name="property_id" defaultValue="">
                <option value="">Créer un nouveau bien</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>{property.address}, {property.city}</option>
                ))}
              </select>
            </label>

            <div className="form-section-title">Informations du bien</div>
            <div className="form-row">
              <label>Type de bien
                <select name="property_type"><option value="apartment">Appartement</option><option value="house">Maison</option><option value="villa">Villa</option><option value="land">Terrain</option><option value="office">Bureau</option><option value="shop">Boutique</option><option value="warehouse">Entrepôt</option></select>
              </label>
              <label>Ville<input name="city" required placeholder="Casablanca" /></label>
            </div>
            <label>Adresse<input name="address" required /></label>
            <label>Quartier<input name="neighborhood" /></label>
            <div className="form-row">
              <label>Surface (m²)<input name="surface" type="number" min="1" required /></label>
              <label>Pièces<input name="rooms" type="number" min="0" defaultValue="3" /></label>
              <label>Chambres<input name="bedrooms" type="number" min="0" defaultValue="2" /></label>
              <label>Salles de bain<input name="bathrooms" type="number" min="0" defaultValue="1" /></label>
            </div>
            <div className="form-row">
              <label>Latitude<input name="latitude" type="number" step="0.0000001" /></label>
              <label>Longitude<input name="longitude" type="number" step="0.0000001" /></label>
            </div>
            <label>Équipements (séparés par des virgules)<input name="features" placeholder="Piscine, Garage, Climatisation" /></label>

            <div className="form-section-title">Annonce</div>
            <div className="form-row">
              <label>Transaction<select name="kind"><option value="sale">Vente</option><option value="rent">Location</option></select></label>
              <label>Prix (MAD)<input name="price" type="number" min="1" required /></label>
            </div>
            <label>Titre<input name="title" maxLength={180} required /></label>
            <label>Description<textarea name="description" rows={5} minLength={20} required /></label>
            <div className="form-row">
              <label>Photos (1 à 10)<input name="photos[]" type="file" accept="image/jpeg,image/png,image/webp" multiple required /></label>
              <label>Plans (optionnel)<input name="plans[]" type="file" accept="application/pdf,image/jpeg,image/png" multiple /></label>
            </div>
            <div className="checkbox-stack">
              <label className="checkbox-field"><input name="submit" type="checkbox" defaultChecked /> Soumettre pour modération</label>
              <label className="checkbox-field"><input name="is_available_immediately" type="checkbox" defaultChecked /> Disponible immédiatement</label>
            </div>
            <label>Date de disponibilité (si non immédiate)<input name="available_from" type="date" /></label>
            <button className="btn btn-primary" type="submit"><UploadCloud size={17} /> Créer l’annonce</button>
          </form>
        </div>
      )}

      {tab === 'properties' && (
        <div className="panel">
          <div className="list-stack">
            {properties.map((property) => (
              <div key={property.id} className="list-row property-row">
                <div>
                  <strong>{property.address}, {property.city}</strong>
                  <p className="muted">{property.property_type} · {property.surface} m²</p>
                  <StatusBadge status={property.certification_status} />
                </div>
                {property.certification_status !== 'certified' && (
                  <form className="inline-form" onSubmit={(event) => void requestCertification(event, property.id)}>
                    <input name="documents[]" type="file" accept="application/pdf,image/jpeg,image/png" multiple required />
                    <button className="btn btn-ghost" type="submit"><ShieldCheck size={15} /> Demander certification</button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'contacts' && (
        <div className="panel">
          {contacts.length === 0 ? <p className="muted">Aucune demande de contact.</p> : (
            <div className="list-stack">
              {contacts.map((contact) => (
                <div key={contact.id} className="list-row contact-row">
                  <div>
                    <strong>{contact.visitor_name}</strong>
                    <p>{contact.message}</p>
                    <small className="muted">{contact.visitor_email} · {formatDate(contact.created_at)}</small>
                  </div>
                  <div className="list-actions">
                    <StatusBadge status={contact.status} />
                    {contact.status === 'new' && <button className="btn btn-secondary" type="button" onClick={() => void updateContactStatus(contact.id, 'read')}>Marquer lu</button>}
                    <button className="btn btn-ghost" type="button" onClick={() => void updateContactStatus(contact.id, 'replied')}><CheckCircle2 size={15} /> Répondu</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="info-strip">
        <FileText size={18} />
        Besoin d’aide ? <Link to="/recherches">Consultez les recherches de biens</Link> pour comprendre les attentes du marché.
      </div>
    </div>
  )
}
