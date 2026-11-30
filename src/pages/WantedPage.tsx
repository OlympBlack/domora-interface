import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Plus, Search } from 'lucide-react'
import { Pagination } from '../components/Pagination'
import { useAuth } from '../hooks/useAuth'
import { api, errorMessage, paginationMeta } from '../lib/api'
import { formatDate, formatPrice, propertyLabel } from '../lib/format'
import type { Paginated, WantedListing } from '../types'

export function WantedPage() {
  const { user } = useAuth()
  const [result, setResult] = useState<Paginated<WantedListing> | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    api<Paginated<WantedListing>>('/wanted-listings?per_page=12', { signal: controller.signal })
      .then(setResult)
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(errorMessage(loadError))
        }
      })

    return () => controller.abort()
  }, [])

  async function publish(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setError('')
    setMessage('')

    try {
      await api('/wanted-listings', {
        method: 'POST',
        body: {
          title: String(data.get('title') ?? ''),
          description: String(data.get('description') ?? ''),
          city: String(data.get('city') ?? ''),
          property_type: String(data.get('property_type') ?? 'apartment'),
          budget_min: String(data.get('budget_min') ?? '') === '' ? null : Number(data.get('budget_min')),
          budget_max: String(data.get('budget_max') ?? '') === '' ? null : Number(data.get('budget_max')),
          surface_min: String(data.get('surface_min') ?? '') === '' ? null : Number(data.get('surface_min')),
          rooms: String(data.get('rooms') ?? '') === '' ? null : Number(data.get('rooms')),
        },
      })
      form.reset()
      setMessage('Votre recherche a été transmise à l’équipe Domora.')
    } catch (publishError) {
      setError(errorMessage(publishError))
    }
  }

  const meta = paginationMeta(result ?? { data: [] })

  return (
    <div className="container page-content">
      <div className="page-heading">
        <span className="eyebrow">Recherches de la communauté</span>
        <h1>Biens recherchés</h1>
        <p>Découvrez les besoins exprimés par les visiteurs et proposez-leur votre bien.</p>
      </div>

      {error !== '' && <div className="alert alert-error">{error}</div>}
      {message !== '' && <div className="alert alert-success">{message}</div>}

      <div className="wanted-layout">
        <div>
          {result === null ? <div className="page-state">Chargement…</div> : result.data.length === 0 ? (
            <div className="alert">Aucune recherche publiée pour le moment.</div>
          ) : (
            <div className="list-stack">
              {result.data.map((item) => (
                <article key={item.id} className="wanted-card">
                  <div className="wanted-icon"><Search size={22} /></div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="wanted-meta">
                      <span><MapPin size={15} /> {item.city}</span>
                      <span>{propertyLabel(item.property_type)}</span>
                      {item.budget_min !== null && item.budget_max !== null && <span>{formatPrice(item.budget_min)} – {formatPrice(item.budget_max)}</span>}
                      {item.surface_min !== null && <span>{item.surface_min} m² min.</span>}
                    </div>
                    <small className="muted">Publiée le {formatDate(item.created_at)}{item.user == null ? '' : ` par ${item.user.name}`}</small>
                  </div>
                </article>
              ))}
            </div>
          )}
          <Pagination meta={meta} onPage={() => undefined} />
        </div>

        <aside className="panel">
          <h2>Publier ma recherche</h2>
          {user === null ? (
            <p className="muted"><Link to="/connexion">Connectez-vous</Link> pour publier votre recherche de bien.</p>
          ) : (
            <form className="stack-form" onSubmit={(event) => void publish(event)}>
              <label>Titre<input name="title" required placeholder="Appartement à louer à Rabat" /></label>
              <label>Description<textarea name="description" rows={3} /></label>
              <label>Ville<input name="city" required /></label>
              <label>Type de bien
                <select name="property_type">
                  <option value="apartment">Appartement</option>
                  <option value="house">Maison</option>
                  <option value="villa">Villa</option>
                  <option value="land">Terrain</option>
                  <option value="office">Bureau</option>
                  <option value="shop">Boutique</option>
                </select>
              </label>
              <div className="form-row">
                <label>Budget min.<input name="budget_min" type="number" min="0" /></label>
                <label>Budget max.<input name="budget_max" type="number" min="0" /></label>
              </div>
              <div className="form-row">
                <label>Surface min.<input name="surface_min" type="number" min="0" /></label>
                <label>Pièces<input name="rooms" type="number" min="0" /></label>
              </div>
              <button className="btn btn-primary" type="submit"><Plus size={16} /> Publier ma recherche</button>
            </form>
          )}
        </aside>
      </div>
    </div>
  )
}
