type GetTokenFn = () => Promise<string | null>

let getToken: GetTokenFn = async () => null

export function setGetToken(fn: GetTokenFn) {
  getToken = fn
}

const API_URL = import.meta.env.VITE_API_URL || ''

export async function fetchWithAuth(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })
}

// Example: fetch protected data from worker
export async function getProtectedData() {
  const response = await fetchWithAuth('/api/protected')
  if (!response.ok) throw new Error('Unauthorized')
  return response.json()
}
