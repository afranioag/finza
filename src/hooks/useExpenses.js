import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import useAuthStore from '../store/authStore'

const useExpenses = ({ year, month } = {}) => {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()

  const now = new Date()
  const y = year ?? now.getFullYear()
  const m = month ?? now.getMonth() + 1

  const firstDay = `${y}-${String(m).padStart(2, '0')}-01`
  const lastDay = new Date(y, m, 0).toISOString().split('T')[0]

  const { data: expenses = [], isLoading, error } = useQuery({
    queryKey: ['expenses', user?.id, y, m],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', firstDay)
        .lte('date', lastDay)
        .order('date', { ascending: false })

      if (error) throw error
      return data
    },
    enabled: !!user,
  })

  const addExpense = useMutation({
    mutationFn: async (expense) => {
      const { error } = await supabase
        .from('expenses')
        .insert({ ...expense, user_id: user.id })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })

  const updateExpense = useMutation({
    mutationFn: async ({ id, ...updates }) => {
      const { error } = await supabase
        .from('expenses')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })

  const deleteExpense = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })

  const togglePaid = useMutation({
    mutationFn: async ({ id, is_paid }) => {
      const { error } = await supabase
        .from('expenses')
        .update({ is_paid: !is_paid })
        .eq('id', id)
        .eq('user_id', user.id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] }),
  })

  return { expenses, isLoading, error, addExpense, updateExpense, deleteExpense, togglePaid }
}

export default useExpenses
