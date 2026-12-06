import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronRight, MapPin, Plus, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { ListingCard } from '../components/ListingCard'
import { api, errorMessage, storageUrl } from '../lib/api'
import { formatNumber } from '../lib/format'
import type { HomePayload } from '../types'

const HERO_FALLBACK_IMAGES = [
  storageUrl('listings/maison-01.webp'),
  storageUrl('listings/interieur-01.webp'),
  storageUrl('listings/maison-03.webp'),
]

const FAQ_ITEMS = [
  {
    question: 'Faut-il créer un compte pour chercher un logement ?',
    answer:
      'Non, la recherche et la consultation des annonces sont accessibles librement sans inscription. En revanche, un compte membre est nécessaire pour enregistrer des favoris, programmer une visite, signaler une annonce ou émettre un intérêt avec réservation.',
  },
  {
    question: 'Comment une annonce est-elle vérifiée ?',
    answer:
      'Chaque annonce soumise sur Domora est examinée par notre équipe de modération avant sa publication. Les propriétaires et professionnels peuvent également demander la certification de leur bien en fournissant les justificatifs requis.',
  },
  {
    question: 'Que comprennent les sommes à l’entrée ?',
    answer:
      'Lors de l’émission d’un intérêt, vous versez un pourcentage de garantie sécurisé via FedaPay pour réserver le bien et déclencher l’accompagnement d’un conseiller Domora. Les modalités finales (caution, loyers d’avance ou prix d’acquisition) sont précisées lors du suivi du dossier.',
  },
  {
    question: 'Que faire si une annonce ne correspond pas à la réalité ?',
    answer:
      'Cliquez sur « Signaler cette annonce » directement sur la fiche du bien en précisant le motif (annonce frauduleuse, prix erroné, bien indisponible ou autre). Nos modérateurs traitent chaque signalement rapidement.',
  },
  {
    question: 'Comment publier une annonce en tant que propriétaire ou démarcheur ?',
    answer:
      'Connectez-vous à votre espace membre puis rendez-vous dans l’espace partenaire pour enregistrer votre bien et publier votre annonce avec photos et caractéristiques. Les professionnels peuvent aussi demander la validation de leur statut Pro.',
  },
]

export function HomePage() {
  const [home, setHome] = useState<HomePayload | null>(null)
  const [error, setError] = useState('')
  const [city, setCity] = useState('')
  const [kind, setKind] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()

    api<HomePayload>('/home', { signal: controller.signal })
      .then(setHome)
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        setError(errorMessage(loadError))
      })

    return () => controller.abort()
  }, [])

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const params = new URLSearchParams()

    if (city !== '') params.set('city', city)
    if (kind !== '') params.set('kind', kind)
    if (propertyType !== '') params.set('property_type', propertyType)

    navigate(`/annonces?${params.toString()}`)
  }

  const heroImages = [0, 1, 2].map((index) => (
    home?.featured[index]?.media?.[0]?.url ?? HERO_FALLBACK_IMAGES[index]
  ))

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15} /> L’immobilier, simplement</div>
            <h1>Trouvez le bien qui vous ressemble.</h1>
            <p>Appartements, villas, terrains et locaux commerciaux : explorez des annonces vérifiées et échangez directement avec leurs propriétaires.</p>
            <form className="hero-search" onSubmit={handleSearch}>
              <label>
                <MapPin size={17} />
                <input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Ville souhaitée" aria-label="Ville" />
              </label>
              <select value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Type de transaction">
                <option value="">Vente ou location</option>
                <option value="sale">Achat</option>
                <option value="rent">Location</option>
              </select>
              <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)} aria-label="Type de bien">
                <option value="">Tous les biens</option>
                <option value="apartment">Appartement</option>
                <option value="house">Maison</option>
                <option value="villa">Villa</option>
                <option value="land">Terrain</option>
                <option value="office">Bureau</option>
                <option value="shop">Boutique</option>
              </select>
              <button className="btn btn-primary" type="submit"><Search size={17} /> Rechercher</button>
            </form>
            <div className="hero-stats">
              <div><strong>{formatNumber(home?.stats.listings ?? 0)}</strong><span>annonces disponibles</span></div>
              <div><strong>{formatNumber(home?.stats.partners ?? 0)}</strong><span>partenaires actifs</span></div>
              <div><strong>{formatNumber(home?.stats.cities ?? 0)}</strong><span>villes couvertes</span></div>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-art-line" />
            <div className="hero-photo hero-photo-main">
              <img src={heroImages[0]} alt="Maison moderne à vendre" />
            </div>
            <div className="hero-photo hero-photo-secondary">
              <img src={heroImages[1]} alt="Intérieur lumineux" />
            </div>
            <div className="hero-photo hero-photo-tertiary">
              <img src={heroImages[2]} alt="Villa avec jardin" />
            </div>
            <div className="hero-art-card hero-art-small"><ShieldCheck size={24} /> Annonces vérifiées</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Sélection Domora</span>
              <h2>Annonces à la une</h2>
            </div>
            <Link className="text-link" to="/annonces">Voir toutes les annonces <ArrowRight size={16} /></Link>
          </div>
          {error !== '' && <div className="alert alert-error">{error}</div>}
          {home === null && error === '' && <div className="page-state">Chargement des annonces…</div>}
          {home !== null && (
            <div className="listing-grid">
              {home.featured.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
            </div>
          )}
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Où cherchez-vous ?</span>
              <h2>Les villes les plus actives</h2>
            </div>
          </div>
          <div className="city-grid">
            {home?.cities.map((cityItem) => (
              <Link key={cityItem.city} className="city-card" to={`/annonces?city=${encodeURIComponent(cityItem.city)}`}>
                <MapPin size={20} />
                <strong>{cityItem.city}</strong>
                <span>{cityItem.listings_count} annonces</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cta-grid">
          <div className="cta-card">
            <span className="eyebrow">Vous êtes propriétaire ?</span>
            <h2>Publiez votre bien en quelques minutes.</h2>
            <p>Créez votre annonce, ajoutez vos photos et suivez les demandes depuis votre espace partenaire.</p>
            <Link className="btn btn-primary" to="/partenaire">Déposer une annonce <ArrowRight size={16} /></Link>
          </div>
          <div className="cta-card cta-card-alt">
            <span className="eyebrow">Vous cherchez sans trouver ?</span>
            <h2>Publiez une recherche de bien.</h2>
            <p>Décrivez le bien idéal et soyez contacté dès qu’une annonce correspondante est validée.</p>
            <Link className="btn btn-secondary" to="/recherches">Publier ma recherche <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="faq-header">
            <span className="faq-eyebrow">QUESTIONS</span>
            <h2>Questions fréquentes</h2>
          </div>
          <div className="faq-list">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaq === index
              return (
                <div key={item.question} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span className="faq-question">
                      <Plus size={18} className="faq-plus" />
                      <span>{item.question}</span>
                    </span>
                    <ChevronRight size={18} className="faq-chevron" />
                  </button>
                  {isOpen && (
                    <div className="faq-answer">
                      <p>{item.answer}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
