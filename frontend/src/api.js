
const API_BASE = 'http://localhost:8000/api'

export async function api(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()

  const headers = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...options.headers,
  }

  // Toute requête de modification doit avoir un jeton CSRF.
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const tokenResponse = await fetch(`${API_BASE}/csrf`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
      },
    })

    const tokenData = await tokenResponse.json().catch(() => ({}))

    if (!tokenResponse.ok || !tokenData.csrf_token) {
      throw new Error(
        tokenData.message || 'Impossible de récupérer le jeton CSRF.'
      )
    }

    headers['X-CSRF-Token'] = tokenData.csrf_token
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    credentials: 'include',
    headers,
    body: options.body !== undefined
      ? JSON.stringify(options.body)
      : undefined,
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw Object.assign(
      new Error(data.message || data.erreur || 'Erreur serveur'),
      { status: res.status }
    )
  }

  return data
}
