import { Link } from 'react-router-dom'
import { Bath, BedDouble, Building2, Eye, MapPin, Ruler } from 'lucide-react'
import { formatNumber, formatPrice, kindLabel, propertyLabel, statusLabel } from '../lib/format'
import type { Listing } from '../types'
import { StatusBadge } from './StatusBadge'

export function ListingCard({ listing }: { listing: Listing }) {
  const image = listing.media?.[0]?.url
  const property = listing.property

  return (
    <article className="listing-card">
      <Link to={`/annonces/${listing.id}`} className="listing-card-media">
        {image !== undefined ? (
          <img src={image} alt={listing.title} loading="lazy" />
        ) : (
          <div className="image-fallback"><Building2 size={36} /></div>
        )}
        <span className="kind-badge">{kindLabel(listing.kind)}</span>
        {listing.status !== 'published' && <StatusBadge status={listing.status} />}
      </Link>

      <div className="listing-card-body">
        <div className="listing-card-top">
          <span className="property-type">          {property == null ? 'Bien' : propertyLabel(property.property_type)}</span>
          <span className="listing-views"><Eye size={14} /> {formatNumber(listing.views_count)}</span>
        </div>
        <h3><Link to={`/annonces/${listing.id}`}>{listing.title}</Link></h3>
        <p className="listing-location"><MapPin size={15} /> {listing.city}, Maroc</p>

        <div className="listing-features">
          {property != null && (
            <>
              <span><Ruler size={15} /> {formatNumber(property.surface)} m²</span>
              <span><BedDouble size={15} /> {property.rooms}</span>
              <span><Bath size={15} /> {property.bathrooms}</span>
            </>
          )}
        </div>

        <div className="listing-card-footer">
          <strong>{formatPrice(listing.price)}{listing.kind === 'rent' ? ' /mois' : ''}</strong>
          <span>{statusLabel(listing.availability)}</span>
        </div>
      </div>
    </article>
  )
}
