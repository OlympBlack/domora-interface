import type { PaginationMeta } from '../types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1'
const APP_URL = API_URL.replace(/\/api\/v1\/?$/, '')
const TOKEN_KEY = 'domora_token'

export function storageUrl(path: string): string {
  return `${APP_URL}/storage/${path.replace(/^\/+/, '')}`
}

export class ApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]>

  constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export type ApiOptions = {
  method?: string
  body?: unknown
  signal?: AbortSignal
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null): void {
  if (token === null) {
    localStorage.removeItem(TOKEN_KEY)
  } else {
    localStorage.setItem(TOKEN_KEY, token)
  }
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const hasBody = options.body !== undefined && options.body !== null
  const isForm = options.body instanceof FormData

  if (hasBody && !isForm) {
    headers['Content-Type'] = 'application/json'
  }

  const token = getToken()

  if (token !== null) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: hasBody ? (isForm ? (options.body as FormData) : JSON.stringify(options.body)) : undefined,
    signal: options.signal,
  })

  const text = await response.text()
  const payload = text === '' ? null : JSON.parse(text) as Record<string, unknown>

  if (!response.ok) {
    const message = typeof payload?.message === 'string' ? payload.message : 'Une erreur est survenue.'
    const errors = (payload?.errors ?? {}) as Record<string, string[]>
    throw new ApiError(message, response.status, errors)
  }

  return payload as T
}

export async function downloadFile(path: string, filename: string): Promise<void> {
  const token = getToken()
  const response = await fetch(`${API_URL}${path}`, {
    headers: token === null ? {} : { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    throw new ApiError('Impossible de télécharger le fichier.', response.status)
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function paginationMeta<T>(payload: {
  meta?: PaginationMeta
  current_page?: number
  last_page?: number
  per_page?: number
  total?: number
  data: T[]
}): PaginationMeta {
  return {
    current_page: payload.meta?.current_page ?? payload.current_page ?? 1,
    last_page: payload.meta?.last_page ?? payload.last_page ?? 1,
    per_page: payload.meta?.per_page ?? payload.per_page ?? payload.data.length,
    total: payload.meta?.total ?? payload.total ?? payload.data.length,
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Une erreur est survenue.'
}
