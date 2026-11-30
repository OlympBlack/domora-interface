import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter, Grid3x3, Map as MapIcon, Search } from 'lucide-react'
import { ListingCard } from '../components/ListingCard'
import { MapView } from '../components/MapView'
import { Pagination } from '../components/Pagination'
import { api, errorMessage, paginationMeta } from '../lib/api'
import type { Listing, Paginated } from '../types'

export function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [result, setResult] = useState<Paginated<Listing> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showMap, setShowMap] = useState(false)
  const query = searchParams.toString()

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)

    api<Paginated<Listing>>(`/listings${query === '' ? '' : `?${query}`}`, { signal: controller.signal })
      .then(setResult)
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        setError(errorMessage(loadError))
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [query])

  function handleFilters(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const params = new URLSearchParams()

    for (const key of ['q', 'city', 'kind', 'property_type', 'min_price', 'max_price', 'min_surface', 'rooms', 'sort']) {
      const value = String(data.get(key) ?? '').trim()

      if (value !== '') {
        params.set(key, value)
      }
    }

    if (data.get('immediate') !== null) {
      params.set('immediate', '1')
    }

    params.set('per_page', '12')
    setSearchParams(params)
  }

  function handlePage(page: number): void {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(page))
    setSearchParams(params)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const meta = paginationMeta(result ?? { data: [] })
  const firstListing = result?.data[0]
  const hasCoordinates = firstListing?.property?.latitude != null && firstListing?.property?.longitude != null

  return (
    <div className="container page-content">
      <div className="page-heading">
        <span className="eyebrow">Catalogue</span>
        <h1>Toutes les annonces</h1>
        <p>Filtrez par ville, type de bien, budget et disponibilité.</p>
      </div>

      <div className="filters-wrap">
        <form className="filters" onSubmit={handleFilters} key={query}>
          <label className="filter-field filter-search">
            <span>Mot-clé</span>
            <div><Search size={16} /><input name="q" defaultValue={searchParams.get('q') ?? ''} placeholder="Titre, description…" /></div>
          </label>
          <label className="filter-field">
            <span>Ville</span>
            <input name="city" defaultValue={searchParams.get('city') ?? ''} placeholder="Casablanca" />
          </label>
          <label className="filter-field">
            <span>Transaction</span>
            <select name="kind" defaultValue={searchParams.get('kind') ?? ''}>
              <option value="">Toutes</option>
              <option value="sale">Vente</option>
              <option value="rent">Location</option>
            </select>
          </label>
          <label className="filter-field">
            <span>Type de bien</span>
            <select name="property_type" defaultValue={searchParams.get('property_type') ?? ''}>
              <option value="">Tous</option>
              <option value="apartment">Appartement</option>
              <option value="house">Maison</option>
              <option value="villa">Villa</option>
              <option value="land">Terrain</option>
              <option value="office">Bureau</option>
              <option value="shop">Boutique</option>
              <option value="warehouse">Entrepôt</option>
            </select>
          </label>
          <label className="filter-field">
            <span>Prix min.</span>
            <input name="min_price" type="number" min="0" defaultValue={searchParams.get('min_price') ?? ''} />
          </label>
          <label className="filter-field">
            <span>Prix max.</span>
            <input name="max_price" type="number" min="0" defaultValue={searchParams.get('max_price') ?? ''} />
          </label>
          <label className="filter-field">
            <span>Surface min. (m²)</span>
            <input name="min_surface" type="number" min="0" defaultValue={searchParams.get('min_surface') ?? ''} />
          </label>
          <label className="filter-field">
            <span>Pièces</span>
            <input name="rooms" type="number" min="0" defaultValue={searchParams.get('rooms') ?? ''} />
          </label>
          <label className="filter-field">
            <span>Trier par</span>
            <select name="sort" defaultValue={searchParams.get('sort') ?? ''}>
              <option value="">Pertinence</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
              <option value="surface_desc">Surface décroissante</option>
            </select>
          </label>
          <label className="checkbox-field">
            <input name="immediate" type="checkbox" defaultChecked={searchParams.get('immediate') !== null} />
            Disponible immédiatement
          </label>
          <button className="btn btn-primary" type="submit"><Filter size={16} /> Filtrer</button>
        </form>
      </div>

      <div className="results-toolbar">
        <span>{meta.total} annonce{meta.total > 1 ? 's' : ''} trouvée{meta.total > 1 ? 's' : ''}</span>
        <button className="btn btn-ghost" type="button" onClick={() => setShowMap(!showMap)}>
          {showMap ? <Grid3x3 size={16} /> : <MapIcon size={16} />}
          {showMap ? 'Masquer la carte' : 'Voir sur la carte'}
        </button>
      </div>

      {error !== '' && <div className="alert alert-error">{error}</div>}
      {loading && <div className="page-state">Chargement des annonces…</div>}
      {!loading && result?.data.length === 0 && <div className="alert">Aucune annonce ne correspond à ces critères.</div>}

      <div className={showMap ? 'results-with-map' : ''}>
        {result !== null && result.data.length > 0 && (
          <div className="listing-grid">
            {result.data.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        )}
        {showMap && hasCoordinates && (
          <div className="results-map">
            <MapView latitude={firstListing.property?.latitude} longitude={firstListing.property?.longitude} height={520} />
            <p>Emplacement approximatif de la première annonce affichée.</p>
          </div>
        )}
      </div>

      <Pagination meta={meta} onPage={handlePage} />
    </div>
  )
}
