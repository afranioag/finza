import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import useAuthStore from '../store/authStore'

// Retorna progresso formatado para exibição no card
// Retorna null se recurrence_type !== 'installment'
export const getInstallmentProgress = (fixedExpense) => {
  if (fixedExpense.recurrence_type !== 'installment') return null
  return {
    current: fixedExpense.current_installment,
    total: fixedExpense.total_installments,
    label: `${fixedExpense.current_installment}/${fixedExpense.total_installments}`,
    percentage: Math.round((fixedExpense.current_installment / fixedExpense.total_installments) * 100),
    isComplete: fixedExpense.current_installment >= fixedExpense.total_installments,
  }
}

const useFixedExpenses = () => {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()

  const { data: fixedExpenses = [], isLoading, error } = useQuery({
    queryKey: ['fixed_expenses', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fixed_expenses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
    enabled: !!user,
  })

  const addFixed = useMutation({
    mutationFn: async (expense) => {
      const { error } = await supabase
        .from('fixed_expenses')
        .insert({ ...expense, user_id: user.id })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fixed_expenses'] }),
  })

  const updateFixed = useMutation({
    mutationFn: async ({ id, ...updates }) => {
      const { error } = await supabase
        .from('fixed_expenses')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fixed_expenses'] }),
  })

  const toggleActive = useMutation({
    mutationFn: async ({ id, is_active }) => {
      const { error } = await supabase
        .from('fixed_expenses')
        .update({ is_active: !is_active })
        .eq('id', id)
        .eq('user_id', user.id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fixed_expenses'] }),
  })

  const deleteFixed = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase
        .from('fixed_expenses')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fixed_expenses'] }),
  })

  // Cria uma nova despesa fixa com suporte a recorrência
  const createFixedExpense = useMutation({
    mutationFn: async (data) => {
      const payload = {
        ...data,
        user_id: user.id,
        current_installment: data.recurrence_type === 'installment' ? 0 : null,
        total_installments: data.recurrence_type === 'installment' ? data.total_installments : null,
      }
      const { data: inserted, error } = await supabase
        .from('fixed_expenses')
        .insert(payload)
        .select('id')
        .single()
      if (error) throw error
      return inserted
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fixed_expenses'] }),
  })

  return { fixedExpenses, isLoading, error, addFixed, updateFixed, toggleActive, deleteFixed, createFixedExpense }
}

export default useFixedExpenses
