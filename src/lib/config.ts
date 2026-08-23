const API_BASE_KEY = 'companion.apiBase'
const TOKEN_KEY = 'companion.token'

export function getApiBase(): string | null {
  return localStorage.getItem(API_BASE_KEY)
}

export function setApiBase(url: string): void {
  localStorage.setItem(API_BASE_KEY, url.replace(/\/$/, ''))
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}
