import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('name')
    if (error) setError(error.message)
    else setStudents(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const addStudent = async (s) => {
    const { data, error } = await supabase.from('students').insert([s]).select().single()
    if (error) throw error
    setStudents(p => [...p, data])
    return data
  }

  const updateStudent = async (id, updates) => {
    const { data, error } = await supabase.from('students').update(updates).eq('id', id).select().single()
    if (error) throw error
    setStudents(p => p.map(s => s.id === id ? data : s))
    return data
  }

  const deleteStudent = async (id) => {
    const { error } = await supabase.from('students').delete().eq('id', id)
    if (error) throw error
    setStudents(p => p.filter(s => s.id !== id))
  }

  return { students, loading, error, refetch: fetch, addStudent, updateStudent, deleteStudent }
}
