import { useCallback, useEffect, useEffectEvent, useState } from 'react'

export interface QueryResult<T> {
  data: T | undefined
  error: string | undefined
  loading: boolean
  refresh: () => void
}

interface State<T> {
  key: string | null
  attempt: number
  data?: T
  error?: string
}

/**
 * Runs `fetcher` whenever `key` changes, ignoring outdated responses.
 * A null key means "do not fetch". Data is kept on screen during a refresh.
 * With `keepPrevious`, the last key's data also stays until the new key's data arrives.
 */
export function useQuery<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
  { keepPrevious = false } = {},
): QueryResult<T> {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State<T>>({ key: null, attempt: 0 })
  const run = useEffectEvent(fetcher)

  useEffect(() => {
    if (key === null) return
    const controller = new AbortController()
    run(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ key, attempt, data })
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : 'Something went wrong'
        setState((previous) => ({
          key,
          attempt,
          data: previous.key === key ? previous.data : undefined,
          error: message,
        }))
      },
    )
    return () => controller.abort()
  }, [key, attempt])

  const refresh = useCallback(() => setAttempt((value) => value + 1), [])
  const current = key !== null && state.key === key
  const loading = key !== null && !(current && state.attempt === attempt)

  return {
    data: current || (keepPrevious && key !== null) ? state.data : undefined,
    error: current && !loading ? state.error : undefined,
    loading,
    refresh,
  }
}
