import { useCallback, useEffect, useRef, useState } from 'react'

export function useAsyncData(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const requestRef = useRef(0)

  const load = useCallback(() => {
    const requestId = (requestRef.current += 1)
    setLoading(true)
    setError(null)
    return Promise.resolve()
      .then(fetcher)
      .then((result) => {
        if (requestRef.current === requestId) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (requestRef.current === requestId) {
          setError(err)
          setLoading(false)
        }
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    load()
    return () => {
      requestRef.current += 1
    }
  }, [load])

  return { data, loading, error, reload: load }
}