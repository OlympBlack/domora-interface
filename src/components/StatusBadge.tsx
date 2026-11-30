const STATUS_MAP: Record<string, { label: string; color: string }> = {
  draft: { label: 'Brouillon', color: 'gray' },
  pending: { label: 'En attente', color: 'yellow' },
  published: { label: 'Publié', color: 'green' },
  expired: { label: 'Expiré', color: 'orange' },
  sold: { label: 'Vendu', color: 'blue' },
  rented: { label: 'Loué', color: 'blue' },
  disabled: { label: 'Désactivé', color: 'red' },
  archived: { label: 'Archivé', color: 'gray' },
  certified: { label: 'Certifié', color: 'green' },
  processing: { label: 'En cours', color: 'blue' },
  accepted: { label: 'Accepté', color: 'green' },
  completed: { label: 'Conclu', color: 'green' },
  confirmed: { label: 'Confirmée', color: 'green' },
  refused: { label: 'Refusée', color: 'red' },
  cancelled: { label: 'Annulée', color: 'gray' },
  approved: { label: 'Approuvé', color: 'green' },
  invited: { label: 'Invité', color: 'blue' },
  unavailable: { label: 'Indisponible', color: 'red' },
  available: { label: 'Disponible', color: 'green' },
  rejected: { label: 'Rejeté', color: 'red' },
  active: { label: 'Actif', color: 'green' },
  suspended: { label: 'Suspendu', color: 'red' },
  needs_correction: { label: 'À corriger', color: 'orange' },
  resolved: { label: 'Résolu', color: 'green' },
  dismissed: { label: 'Classé', color: 'gray' },
  new: { label: 'Nouveau', color: 'blue' },
  read: { label: 'Lu', color: 'gray' },
  replied: { label: 'Répondu', color: 'blue' },
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase().replaceAll('_', '-')
  const entry = STATUS_MAP[status.toLowerCase()]
  const label = entry?.label ?? status.replaceAll('_', ' ')
  const color = entry?.color ?? 'gray'

  return <span className={`status-badge status-${normalized} status-color-${color}`}>{label}</span>
}
