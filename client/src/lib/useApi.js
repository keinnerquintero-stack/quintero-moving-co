import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

// Loads a GET endpoint and exposes { data, error, loading, reload }.
export function useApi(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const load = useCallback(() => {
    if (!url) return Promise.resolve()
    return api.get(url)
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => setState({ data: null, error, loading: false }))
  }, [url])
  const [loadedUrl, setLoadedUrl] = useState(url)
  if (url !== loadedUrl) { setLoadedUrl(url); setState((s) => ({ ...s, loading: true })) }
  useEffect(() => { load() }, [load])
  return { ...state, reload: load }
}
