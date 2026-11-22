import { useEffect, useState } from 'react'
import { apiGet } from '../api/client'

/** Loads JSON from the backend once. Returns { data, loading, error }. */
export default function useApi(path, initial = null) {
  const [state, setState] = useState({ data: initial, loading: true, error: null })

  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))
    apiGet(path, { signal: controller.signal })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState((s) => ({ ...s, loading: false, error }))
      })
    return () => controller.abort()
  }, [path])

  return state
}
