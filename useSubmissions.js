import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useSubmissions() {
  const [loading, setLoading] = useState(false)

  const upsertSubmission = useCallback(async ({ assignment_id, student_id, status, notes }) => {
    setLoading(true)
    const { data, error } = await supabase
      .from('submissions')
      .upsert({ assignment_id, student_id, status, notes, submitted_at: new Date().toISOString() },
               { onConflict: 'assignment_id,student_id' })
      .select('*, students(*)')
      .single()
    setLoading(false)
    if (error) throw error
    return data
  }, [])

  const getByAssignment = useCallback(async (assignment_id) => {
    const { data, error } = await supabase
      .from('submissions')
      .select('*, students(*)')
      .eq('assignment_id', assignment_id)
    if (error) throw error
    return data || []
  }, [])

  return { upsertSubmission, getByAssignment, loading }
}
