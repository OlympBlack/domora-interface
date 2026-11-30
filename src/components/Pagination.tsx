import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PaginationMeta } from '../types'

type Props = {
  meta: PaginationMeta
  onPage: (page: number) => void
}

export function Pagination({ meta, onPage }: Props) {
  if (meta.last_page <= 1) {
    return null
  }

  const pages = Array.from({ length: meta.last_page }, (_, index) => index + 1)

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)}>
        <ChevronLeft size={16} /> Précédent
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={page === meta.current_page ? 'active' : ''}
          onClick={() => onPage(page)}
        >
          {page}
        </button>
      ))}
      <button type="button" disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)}>
        Suivant <ChevronRight size={16} />
      </button>
    </nav>
  )
}
