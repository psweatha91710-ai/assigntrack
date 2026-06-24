import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useAssignments() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('assignments')
      .select(`*, submissions(*, students(*))`)
      .order('due_date')
    if (error) setError(error.message)
    else setAssignments(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const addAssignment = async (a) => {
    const { data, error } = await supabase.from('assignments').insert([a]).select().single()
    if (error) throw error
    setAssignments(p => [...p, { ...data, submissions: [] }])
    return data
  }

  const deleteAssignment = async (id) => {
    const { error } = await supabase.from('assignments').delete().eq('id', id)
    if (error) throw error
    setAssignments(p => p.filter(a => a.id !== id))
  }

  return { assignments, loading, error, refetch: fetch, addAssignment, deleteAssignment }
}
