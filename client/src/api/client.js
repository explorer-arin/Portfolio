// Single place that knows where the backend lives.
// Dev: leave VITE_API_URL empty - Vite proxies /api to the FastAPI server (see vite.config.js).
// Production: set VITE_API_URL to your deployed API, e.g. https://api.example.com
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export async function apiGet(path, { signal } = {}) {
  const res = await fetch(`${API_BASE}${path}`, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

// Turns "/api/resume/download" into a full URL; leaves absolute links alone.
export function apiUrl(pathOrUrl) {
  if (!pathOrUrl) return null
  return /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : `${API_BASE}${pathOrUrl}`
}

// Write requests (admin page). `body` is sent as JSON, `form` as multipart (file upload).
export async function apiSend(method, path, { key, body, form } = {}) {
  const headers = { Accept: 'application/json', 'X-API-Key': key || '' }
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const res = await fetch(`${API_BASE}${path}`, { method, headers, body: payload })
  if (!res.ok) {
    let msg = `Request failed (${res.status})`
    try {
      const { detail } = await res.json()
      if (typeof detail === 'string') msg = detail
      else if (Array.isArray(detail)) msg = detail.map((d) => `${(d.loc || []).slice(1).join('.')}: ${d.msg}`).join('; ')
    } catch { /* no JSON body */ }
    const err = new Error(msg)
    err.status = res.status
    throw err
  }
  return res.status === 204 ? null : res.json()
}

// Cloudinary can resize and compress on the fly: ask for a smaller, optimised copy.
export function optimizeImage(url, width = 800) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`)
}
