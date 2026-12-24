import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Topic } from '@/lib/types'

export function useTopics() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const { data, error: err } = await supabase
        .from('topics')
        .select('*')
        .eq('active', true)
        .order('sort_order')
      if (!mounted) return
      if (err) setError(err.message)
      else setTopics((data as Topic[]) ?? [])
      setLoading(false)
    })()
    return () => {
      mounted = false
    }
  }, [])

  return { topics, loading, error }
}

const DISPLAY_TZ = 'America/Chicago'

/** Calendar dates (YYYY-MM-DD) shown in Central Time so they do not shift by browser timezone. */
export function formatDate(isoDate: string) {
  const day = isoDate.slice(0, 10)
  const d = new Date(`${day}T12:00:00`)
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: DISPLAY_TZ,
  })
}

/** Date plus optional free-text session time, always labeled CT. */
export function formatSessionWhen(isoDate: string, timeNote?: string | null) {
  const date = formatDate(isoDate)
  const note = (timeNote ?? '').trim()
  if (!note) return `${date} · CT`
  const hasTz = /\b(CT|CST|CDT|Central)\b/i.test(note)
  return hasTz ? `${date} · ${note}` : `${date} · ${note} CT`
}
