import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck, CheckCircle2, Download, FileWarning, ScrollText, Search, Send,
  Settings as SettingsIcon, ShieldCheck, Users, Briefcase, Heart,
} from 'lucide-react'
import { StatusBadge } from '../components/StatusBadge'
import { api, downloadFile, errorMessage } from '../lib/api'
import { formatDate, formatNumber, formatPrice } from '../lib/format'
import type {
  AdminOverview, AppSetting, AuditLog, Certification, Interest, Listing, Paginated, Recommendation,
  Report, User, Visit, WantedListing,
} from '../types'

type Tab = 'overview' | 'moderation' | 'users' | 'reports' | 'certifications' | 'recommendations' | 'wanted' | 'interests' | 'pro_requests' | 'settings' | 'audit'

type RejectionReason = { id: number; label: string }

export function AdminPage() {
  const [tab, setTab] = useState<Tab>('overview')
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [queue, setQueue] = useState<Listing[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [certifications, setCertifications] = useState<Certification[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [wanted, setWanted] = useState<WantedListing[]>([])
  const [settings, setSettings] = useState<AppSetting[]>([])
  const [audit, setAudit] = useState<AuditLog[]>([])
  const [reasons, setReasons] = useState<RejectionReason[]>([])
  // New tabs
  const [adminInterests, setAdminInterests] = useState<Interest[]>([])
  const [adminVisits, setAdminVisits] = useState<Visit[]>([])
  const [proRequests, setProRequests] = useState<User[]>([])
  const [interestNotes, setInterestNotes] = useState<Record<number, string>>({})
  const [rejectReasons, setRejectReasons] = useState<Record<number, string>>({})
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadData(): Promise<void> {
    try {
      const [
        overviewResponse, queueResponse, usersResponse, reportsResponse, certificationsResponse,
        recommendationsResponse, wantedResponse, settingsResponse, auditResponse, reasonsResponse,
        interestsResponse, visitsResponse, proResponse,
      ] = await Promise.all([
        api<AdminOverview>('/admin/overview'),
        api<Paginated<Listing>>('/admin/listings?status=pending&per_page=50'),
        api<Paginated<User>>('/admin/users?per_page=50'),
        api<Paginated<Report>>('/admin/reports?per_page=50'),
        api<Paginated<Certification>>('/admin/certifications?per_page=50'),
        api<Paginated<Recommendation>>('/admin/recommendations?per_page=50'),
        api<Paginated<WantedListing>>('/admin/wanted-listings?per_page=50'),
        api<AppSetting[]>('/admin/settings'),
        api<Paginated<AuditLog>>('/admin/audit-logs?per_page=50'),
        api<RejectionReason[]>('/admin/rejection-reasons'),
        api<Paginated<Interest>>('/admin/interests?per_page=50'),
        api<Paginated<Visit>>('/admin/visits?per_page=50'),
        api<Paginated<User>>('/admin/users?professional_status=pending&per_page=50'),
      ])

      setOverview(overviewResponse)
      setQueue(queueResponse.data)
      setUsers(usersResponse.data)
      setReports(reportsResponse.data)
      setCertifications(certificationsResponse.data)
      setRecommendations(recommendationsResponse.data)
      setWanted(wantedResponse.data)
      setSettings(settingsResponse)
      setAudit(auditResponse.data)
      setReasons(reasonsResponse)
      setAdminInterests(interestsResponse.data)
      setAdminVisits(visitsResponse.data)
      setProRequests(proResponse.data)
    } catch (loadError) {
      setError(errorMessage(loadError))
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  async function moderate(listing: Listing, decision: string, reasonId?: number, note?: string): Promise<void> {
    setError('')

    try {
      await api(`/admin/listings/${listing.id}/moderate`, {
        method: 'POST',
        body: { decision, rejection_reason_id: reasonId, note },
      })
      setMessage(`Annonce ${decision === 'approve' ? 'publiée' : decision === 'reject' ? 'rejetée' : 'renvoyée en correction'}.`)
      await loadData()
    } catch (moderationError) {
      setError(errorMessage(moderationError))
    }
  }

  async function handleModeration(event: FormEvent<HTMLButtonElement>, listing: Listing, decision: string): Promise<void> {
    const row = event.currentTarget.closest<HTMLElement>('.list-row')
    const reasonValue = row?.querySelector<HTMLSelectElement>('select[name="reason"]')?.value ?? ''
    const noteValue = row?.querySelector<HTMLTextAreaElement>('textarea[name="note"]')?.value ?? ''

    if (decision !== 'approve' && reasonValue === '') {
      setError('Sélectionnez un motif avant de corriger ou rejeter cette annonce.')
      return
    }

    await moderate(
      listing,
      decision,
      reasonValue === '' ? undefined : Number(reasonValue),
      noteValue === '' ? undefined : noteValue,
    )
  }

  async function updateUserStatus(id: number, accountStatus: string): Promise<void> {
    try {
      await api(`/admin/users/${id}`, { method: 'PUT', body: { account_status: accountStatus } })
      await loadData()
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function updateReport(id: number, status: string): Promise<void> {
    try {
      await api(`/admin/reports/${id}`, { method: 'PATCH', body: { status } })
      await loadData()
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function updateCertification(id: number, status: string): Promise<void> {
    try {
      await api(`/admin/certifications/${id}`, { method: 'PATCH', body: { status } })
      await loadData()
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function updateRecommendation(id: number, status: string): Promise<void> {
    try {
      await api(`/admin/recommendations/${id}`, { method: 'PATCH', body: { status } })
      await loadData()
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function updateWanted(id: number, status: string): Promise<void> {
    try {
      await api(`/admin/wanted-listings/${id}`, { method: 'PATCH', body: { status } })
      await loadData()
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function updateSettings(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const data = new FormData(event.currentTarget)

    try {
      await api('/admin/settings', {
        method: 'PUT',
        body: {
          settings: settings.map((setting) => ({
            key: setting.key,
            value: String(data.get(`setting-${setting.id}`) ?? setting.value),
          })),
        },
      })
      setMessage('Paramètres enregistrés.')
      await loadData()
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function exportListings(): Promise<void> {
    try {
      await downloadFile('/admin/exports/listings', 'domora-annonces.csv')
    } catch (exportError) {
      setError(errorMessage(exportError))
    }
  }

  async function updateInterestStatus(id: number, status: string): Promise<void> {
    setError('')

    try {
      const note = interestNotes[id] ?? ''
      await api(`/admin/interests/${id}`, { method: 'PATCH', body: { status, note } })
      setAdminInterests(adminInterests.map((i) => i.id === id ? { ...i, status, note } : i))
      setMessage('Statut de l\'intérêt mis à jour.')
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  async function updateProStatus(id: number, status: 'approved' | 'rejected'): Promise<void> {
    setError('')

    try {
      const reason = rejectReasons[id] ?? ''
      await api(`/admin/users/${id}/professional-status`, {
        method: 'POST',
        body: status === 'approved' ? { status } : { status, reason },
      })
      setProRequests(proRequests.filter((u) => u.id !== id))
      setMessage(`Statut professionnel ${status === 'approved' ? 'approuvé' : 'rejeté'}.`)
    } catch (updateError) {
      setError(errorMessage(updateError))
    }
  }

  const tabs: { key: Tab; label: string; icon: LucideIcon }[] = [
    { key: 'overview', label: 'Vue d\u2019ensemble', icon: ShieldCheck },
    { key: 'moderation', label: `Modération (${queue.length})`, icon: CheckCircle2 },
    { key: 'users', label: 'Utilisateurs', icon: Users },
    { key: 'reports', label: `Signalements (${reports.length})`, icon: FileWarning },
    { key: 'certifications', label: 'Certifications', icon: BadgeCheck },
    { key: 'recommendations', label: 'Recommandations', icon: Send },
    { key: 'wanted', label: 'Demandes de biens', icon: Search },
    { key: 'interests', label: `Intérêts (${adminInterests.length})`, icon: Heart },
    { key: 'pro_requests', label: `Statuts pro (${proRequests.length})`, icon: Briefcase },
    { key: 'settings', label: 'Paramètres', icon: SettingsIcon },
    { key: 'audit', label: 'Journaux', icon: ScrollText },
  ]

  return (
    <div className="container page-content">
      <div className="page-heading">
        <span className="eyebrow">Administration</span>
        <h1>Pilotage de la plateforme</h1>
        <p>Modération, utilisateurs, signalements, certifications et paramètres.</p>
      </div>

      {error !== '' && <div className="alert alert-error">{error}</div>}
      {message !== '' && <div className="alert alert-success">{message}</div>}

      <div className="dashboard-tabs admin-tabs">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" className={tab === key ? 'active' : ''} onClick={() => setTab(key)}><Icon size={15} /> {label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="panel">
          {overview === null ? <p className="muted">Chargement…</p> : (
            <>
              <div className="stats-grid">
                {Object.entries(overview.stats).map(([key, value]) => (
                  <div key={key} className="stat-card"><strong>{formatNumber(value)}</strong><span>{key.replaceAll('_', ' ')}</span></div>
                ))}
              </div>
              <div className="chart">
                <h3>Activité récente</h3>
                <div className="chart-bars">
                  {overview.monthly.map((item) => (
                    <div key={item.label} className="chart-column">
                      <div className="chart-bar" style={{ height: `${Math.max(8, item.listings * 8)}px` }} />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="list-stack">
                 {overview.queue.map((listing) => (
                  <div key={listing.id} className="list-row">
                    <div><strong>{listing.title}</strong><p className="muted">{listing.city} · {formatPrice(listing.price)}</p></div>
                    <button className="btn btn-ghost" type="button" onClick={() => setTab('moderation')}>Examiner</button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'moderation' && (
        <div className="panel">
          {queue.length === 0 ? <p className="muted">Aucune annonce en attente.</p> : (
            <div className="list-stack">
              {queue.map((listing) => (
                <div key={listing.id} className="list-row moderation-row">
                  <div className="moderation-info">
                    <strong>{listing.title}</strong>
                    <p className="muted">{listing.city} · {formatPrice(listing.price)} · {listing.partner?.name ?? ''}</p>
                    <p>{listing.description.slice(0, 180)}…</p>
                  </div>
                  <div className="moderation-controls">
                    <select name="reason" defaultValue="">
                      <option value="">Motif (si refus)</option>
                      {reasons.map((reason) => <option key={reason.id} value={reason.id}>{reason.label}</option>)}
                    </select>
                    <textarea name="note" rows={2} placeholder="Note interne ou explication" />
                    <div className="button-row">
                      <button className="btn btn-primary" type="button" onClick={(event) => void handleModeration(event, listing, 'approve')}>Approuver</button>
                      <button className="btn btn-secondary" type="button" onClick={(event) => void handleModeration(event, listing, 'correction')}>Corriger</button>
                      <button className="btn btn-danger" type="button" onClick={(event) => void handleModeration(event, listing, 'reject')}>Rejeter</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="panel">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Utilisateur</th><th>Rôles</th><th>Statut</th><th>Professionnel</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account.id}>
                    <td><strong>{account.name}</strong><br /><small>{account.email}</small></td>
                    <td>{account.roles.map((role) => role.slug).join(', ')}</td>
                    <td><StatusBadge status={account.account_status} /></td>
                    <td><StatusBadge status={account.professional_status} /></td>
                    <td>
                      <select defaultValue={account.account_status} onChange={(event) => void updateUserStatus(account.id, event.target.value)}>
                        <option value="active">Actif</option>
                        <option value="suspended">Suspendu</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="panel">
          {reports.length === 0 ? <p className="muted">Aucun signalement.</p> : (
            <div className="list-stack">
              {reports.map((report) => (
                <div key={report.id} className="list-row">
                  <div><strong>{report.reason}</strong><p>{report.details}</p><small className="muted">{formatDate(report.created_at)}</small></div>
                  <div className="list-actions">
                    <StatusBadge status={report.status} />
                    <button className="btn btn-ghost" type="button" onClick={() => void updateReport(report.id, 'resolved')}>Résoudre</button>
                    <button className="btn btn-ghost" type="button" onClick={() => void updateReport(report.id, 'dismissed')}>Classer</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'certifications' && (
        <div className="panel">
          {certifications.length === 0 ? <p className="muted">Aucune demande de certification.</p> : (
            <div className="list-stack">
              {certifications.map((certification) => (
                <div key={certification.id} className="list-row">
                  <div>
                    <strong>{certification.property?.address ?? `Bien #${certification.property?.id ?? ''}`}</strong>
                    <p className="muted">{certification.property?.user?.name} · {formatDate(certification.created_at)}</p>
                  </div>
                  <div className="list-actions">
                    <StatusBadge status={certification.status} />
                    <button className="btn btn-primary" type="button" onClick={() => void updateCertification(certification.id, 'certified')}>Certifier</button>
                    <button className="btn btn-ghost" type="button" onClick={() => void updateCertification(certification.id, 'rejected')}>Refuser</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'recommendations' && (
        <div className="panel">
          {recommendations.length === 0 ? <p className="muted">Aucune recommandation.</p> : (
            <div className="list-stack">
              {recommendations.map((item) => (
                <div key={item.id} className="list-row">
                  <div><strong>{item.name}</strong><p className="muted">{item.email}</p></div>
                  <div className="list-actions">
                    <StatusBadge status={item.status} />
                    <button className="btn btn-primary" type="button" onClick={() => void updateRecommendation(item.id, 'invited')}>Inviter</button>
                    <button className="btn btn-ghost" type="button" onClick={() => void updateRecommendation(item.id, 'rejected')}>Refuser</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'wanted' && (
        <div className="panel">
          {wanted.length === 0 ? <p className="muted">Aucune recherche de bien.</p> : (
            <div className="list-stack">
              {wanted.map((item) => (
                <div key={item.id} className="list-row">
                  <div><strong>{item.title}</strong><p className="muted">{item.city} · {item.property_type} · {item.user?.name}</p></div>
                  <div className="list-actions">
                    <StatusBadge status={item.status} />
                    <select defaultValue={item.status} onChange={(event) => void updateWanted(item.id, event.target.value)}>
                      <option value="pending">En attente</option>
                      <option value="published">Publiée</option>
                      <option value="archived">Archivée</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Intérêts (admin) ───────────────────────────────────────────────────── */}
      {tab === 'interests' && (
        <div className="panel">
          <h2>Intérêts soumis</h2>
          {adminInterests.length === 0 ? <p className="muted">Aucun intérêt soumis.</p> : (
            <div className="list-stack">
              {adminInterests.map((interest) => (
                <div key={interest.id} className="list-row">
                  <div style={{ flex: 1 }}>
                    <strong>{interest.listing_title ?? `Annonce #${interest.listing_id}`}</strong>
                    <p className="muted">Garantie {formatPrice(interest.guaranteed_amount)} · {formatDate(interest.created_at)}</p>
                  </div>
                  <div className="list-actions" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                    <StatusBadge status={interest.status} />
                    <select
                      defaultValue={interest.status}
                      onChange={(e) => {
                        setAdminInterests(adminInterests.map((i) => i.id === interest.id ? { ...i, status: e.target.value } : i))
                      }}
                    >
                      <option value="pending">En attente</option>
                      <option value="processing">En cours</option>
                      <option value="accepted">Accepté</option>
                      <option value="rejected">Rejeté</option>
                      <option value="completed">Conclu</option>
                    </select>
                    <textarea
                      rows={2}
                      placeholder="Note..."
                      defaultValue={interest.note ?? ''}
                      onChange={(e) => setInterestNotes({ ...interestNotes, [interest.id]: e.target.value })}
                    />
                    <button className="btn btn-primary" type="button" onClick={() => void updateInterestStatus(interest.id, adminInterests.find((i) => i.id === interest.id)?.status ?? interest.status)}>
                      Enregistrer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h2 style={{ marginTop: '2rem' }}>Visites</h2>
          {adminVisits.length === 0 ? <p className="muted">Aucune visite.</p> : (
            <div className="list-stack">
              {adminVisits.map((visit) => (
                <div key={visit.id} className="list-row">
                  <div>
                    <strong>{visit.listing_title ?? `Annonce #${visit.listing_id}`}</strong>
                    <p className="muted">
                      {visit.requester?.name ?? '—'} → {visit.owner?.name ?? '—'} · {formatDate(visit.scheduled_at)}
                    </p>
                  </div>
                  <StatusBadge status={visit.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Statuts pro ───────────────────────────────────────────────────────── */}
      {tab === 'pro_requests' && (
        <div className="panel">
          <h2>Demandes de statut professionnel</h2>
          {proRequests.length === 0 ? <p className="muted">Aucune demande en attente.</p> : (
            <div className="list-stack">
              {proRequests.map((account) => (
                <div key={account.id} className="list-row">
                  <div style={{ flex: 1 }}>
                    <strong>{account.name}</strong>
                    <p className="muted">{account.email}</p>
                    {account.company_name != null && <p className="muted">Société : {account.company_name}</p>}
                    {account.registration_number != null && <p className="muted">N° RC : {account.registration_number}</p>}
                  </div>
                  <div className="list-actions" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                    <StatusBadge status={account.professional_status} />
                    <input
                      placeholder="Motif de rejet (optionnel)"
                      style={{ fontSize: '0.85rem' }}
                      onChange={(e) => setRejectReasons({ ...rejectReasons, [account.id]: e.target.value })}
                    />
                    <div className="button-row">
                      <button className="btn btn-primary" type="button" onClick={() => void updateProStatus(account.id, 'approved')}>Valider</button>
                      <button className="btn btn-danger" type="button" onClick={() => void updateProStatus(account.id, 'rejected')}>Rejeter</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div className="panel">
          <form className="stack-form" onSubmit={(event) => void updateSettings(event)}>
            {settings.map((setting) => (
              <label key={setting.id}>{setting.key}<input name={`setting-${setting.id}`} defaultValue={setting.value} /></label>
            ))}
            <button className="btn btn-primary" type="submit">Enregistrer</button>
          </form>
          <button className="btn btn-secondary export-button" type="button" onClick={() => void exportListings()}><Download size={16} /> Exporter les annonces (CSV)</button>
        </div>
      )}

      {tab === 'audit' && (
        <div className="panel">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Action</th><th>Utilisateur</th><th>Objet</th><th>Date</th></tr></thead>
              <tbody>
                {audit.map((log) => (
                  <tr key={log.id}>
                    <td><strong>{log.action}</strong></td>
                    <td>{log.user?.name ?? 'Système'}</td>
                    <td>{log.subject_type === null ? '—' : `${log.subject_type} #${log.subject_id}`}</td>
                    <td>{formatDate(log.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
