import { useEffect } from 'react'
import { useLastVisited } from '../../lib/storage'

/** Records the last detail page for "continue where you left off". */
export function useTrackVisit(path: string | null, title: string) {
  const [, setLast] = useLastVisited()
  useEffect(() => { if (path) setLast({ path, title, at: Date.now() }) }, [path, title, setLast])
}
