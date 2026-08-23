import { getApiBase, getToken, clearToken } from './config'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function authHeaders(): Record<string, string> {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getApiBase()
  if (!base) throw new Error('API base URL is not configured')

  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      ...authHeaders(),
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (res.status === 401) {
    clearToken()
    throw new ApiError(401, 'Unauthorized')
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(res.status, body.error || `Request failed: ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export interface LoginResponse {
  ok: boolean
  token: string
}

export function login(email: string, password: string): Promise<LoginResponse> {
  return request('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export interface RemoteArticleSummary {
  id: number
  feed_id: number
  feed_name: string
  title: string
  url: string
  published_at: string | null
  lang: string | null
  summary: string | null
  excerpt: string | null
  og_image: string | null
  seen_at: string | null
  read_at: string | null
  bookmarked_at: string | null
  liked_at: string | null
}

export interface ArticleListResponse {
  articles: RemoteArticleSummary[]
  total: number
  has_more: boolean
}

export function listUnreadArticles(limit = 100, offset = 0): Promise<ArticleListResponse> {
  return request(`/api/articles?unread=1&limit=${limit}&offset=${offset}`)
}

export interface RemoteArticleDetail extends RemoteArticleSummary {
  full_text: string | null
  full_text_ja: string | null
}

export function getArticleByUrl(url: string): Promise<RemoteArticleDetail> {
  return request(`/api/articles/by-url?url=${encodeURIComponent(url)}`)
}

export function batchMarkSeen(ids: number[]): Promise<{ updated: number }> {
  return request('/api/articles/batch-seen', {
    method: 'POST',
    body: JSON.stringify({ ids }),
  })
}
