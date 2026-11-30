import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'
import { api, errorMessage } from '../lib/api'

type PendingInterest = {
  listingId: number
  percentage: number
  note: string
}

export function PaymentReturnPage() {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Vérification de votre paiement FedaPay en cours…')
  const [listingId, setListingId] = useState<number | null>(null)

  useEffect(() => {
    const transactionId = searchParams.get('id') ?? searchParams.get('transaction_id') ?? searchParams.get('token') ?? ''
    const rawPending = sessionStorage.getItem('domora_pending_interest')

    if (transactionId === '' || rawPending === null) {
      setStatus('error')
      setMessage('Informations de transaction introuvables. Veuillez réessayer depuis la page de l’annonce.')
      return
    }

    let pending: PendingInterest
    try {
      pending = JSON.parse(rawPending) as PendingInterest
    } catch {
      setStatus('error')
      setMessage('Données de réservation invalides.')
      return
    }

    setListingId(pending.listingId)

    const paymentStatus = searchParams.get('status')
    if (paymentStatus === 'canceled' || paymentStatus === 'declined') {
      setStatus('error')
      setMessage('Le paiement a été annulé ou refusé.')
      return
    }

    api(`/listings/${pending.listingId}/interests/confirm-payment`, {
      method: 'POST',
      body: {
        transaction_id: transactionId,
        percentage: pending.percentage,
        note: pending.note,
      },
    })
      .then(() => {
        sessionStorage.removeItem('domora_pending_interest')
        setStatus('success')
        setMessage('Votre paiement est confirmé et votre intérêt a bien été enregistré. Un conseiller Domora vous contactera très prochainement.')
      })
      .catch((confirmError: unknown) => {
        setStatus('error')
        setMessage(errorMessage(confirmError))
      })
  }, [searchParams])

  return (
    <div className="container page-content" style={{ maxWidth: '600px', margin: '3rem auto' }}>
      <section className="panel" style={{ textAlign: 'center', padding: '2.5rem' }}>
        {status === 'loading' && (
          <>
            <Loader2 size={40} style={{ margin: '0 auto 1rem' }} />
            <h1>Validation du paiement</h1>
            <p className="muted">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle2 size={44} color="#16a34a" style={{ margin: '0 auto 1rem' }} />
            <h1>Réservation confirmée</h1>
            <p>{message}</p>
            <div className="button-row" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
              {listingId !== null && (
                <Link className="btn btn-primary" to={`/annonces/${listingId}`}>Retour à l’annonce</Link>
              )}
              <Link className="btn btn-secondary" to="/espace">Voir mes intérêts</Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertTriangle size={44} color="#dc2626" style={{ margin: '0 auto 1rem' }} />
            <h1>Paiement non confirmé</h1>
            <p className="alert alert-error">{message}</p>
            <div className="button-row" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
              {listingId !== null ? (
                <Link className="btn btn-primary" to={`/annonces/${listingId}`}>Retour à l’annonce</Link>
              ) : (
                <Link className="btn btn-primary" to="/annonces">Parcourir les annonces</Link>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
