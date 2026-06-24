const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export const api = {
  post: async (path: string, body: any, token?: string) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: JSON.stringify(body)
    })
    return res.json()
  },
  get: async (path: string, token?: string) => {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      credentials: 'include'
    })
    return res.json()
  }
}
