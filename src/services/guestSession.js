const SESSION_KEY = 'nepship-guest-session-id'

export function getGuestSessionId() {
  const existing = window.localStorage.getItem(SESSION_KEY)

  if (existing) return existing

  const sessionId = crypto.randomUUID()
  window.localStorage.setItem(SESSION_KEY, sessionId)

  return sessionId
}
