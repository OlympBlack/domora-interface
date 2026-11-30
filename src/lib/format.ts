const priceFormatter = new Intl.NumberFormat('fr-MA', {
  style: 'currency',
  currency: 'MAD',
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('fr-MA')

export function formatPrice(value: string | number): string {
  return priceFormatter.format(Number(value))
}

export function formatNumber(value: string | number): string {
  return numberFormatter.format(Number(value))
}

export function formatDate(value: string | null | undefined): string {
  if (value == null || value === '') {
    return '—'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium' }).format(date)
}

export function formatDateTime(value: string | null | undefined): string {
  if (value == null || value === '') {
    return '—'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function kindLabel(kind: string): string {
  return kind === 'rent' ? 'Location' : 'Vente'
}

export function propertyLabel(type: string): string {
  const labels: Record<string, string> = {
    apartment: 'Appartement',
    house: 'Maison',
    villa: 'Villa',
    land: 'Terrain',
    office: 'Bureau',
    shop: 'Boutique',
    warehouse: 'Entrepôt',
  }

  return labels[type] ?? type
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'En attente',
    published: 'Publiée',
    needs_correction: 'À corriger',
    rejected: 'Rejetée',
    sold: 'Vendue',
    rented: 'Louée',
    expired: 'Expirée',
    archived: 'Archivée',
    draft: 'Brouillon',
    available: 'Disponible',
    unavailable: 'Indisponible',
    new: 'Nouveau',
    read: 'Lu',
    replied: 'Répondu',
    resolved: 'Résolu',
    dismissed: 'Classé',
    pending_reports: 'Signalements',
    active: 'Actif',
    suspended: 'Suspendu',
    deleted: 'Supprimé',
    approved: 'Approuvé',
    invited: 'Invité',
    certified: 'Certifié',
  }

  return labels[status] ?? status
}
