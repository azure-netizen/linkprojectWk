import type { TrainingItem } from '../types/littera'

const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000
const AUTH_STORAGE_KEY = 'authData'

export type AuthData = {
  mobileNumber: string
  trainings: TrainingItem[]
  loginTime: string
}

export function setItemWithExpiry(key: string, value: string, ttl = FIFTEEN_DAYS_MS) {
  const now = Date.now()
  const payload = {
    value,
    expiry: now + ttl,
  }
  localStorage.setItem(key, JSON.stringify(payload))
}

export function getItemWithExpiry(key: string) {
  const itemStr = localStorage.getItem(key)
  if (!itemStr) {
    return null
  }

  try {
    const parsed = JSON.parse(itemStr) as { value: string; expiry: number }
    if (Date.now() > parsed.expiry) {
      localStorage.removeItem(key)
      return null
    }
    return parsed.value
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

export function removeItem(key: string) {
  localStorage.removeItem(key)
}

export function setAuthData(data: AuthData, ttl = FIFTEEN_DAYS_MS) {
  setItemWithExpiry(AUTH_STORAGE_KEY, JSON.stringify(data), ttl)
}

export function getAuthData(): AuthData | null {
  const stored = getItemWithExpiry(AUTH_STORAGE_KEY)
  if (!stored) {
    return null
  }
  try {
    return JSON.parse(stored) as AuthData
  } catch {
    removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

export function clearAuthData() {
  removeItem(AUTH_STORAGE_KEY)
}
