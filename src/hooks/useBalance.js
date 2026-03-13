import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import useAuthStore from '../store/authStore'

const useBalance = () => {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()

  const { data: balance, isLoading, error } = useQuery({
    queryKey: ['balance', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('balance')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error && error.code === 'PGRST116') return { amount: 0 }
      if (error) throw error
      return data
    },
    enabled: !!user,
  })

  const updateBalance = useMutation({
    mutationFn: async (amount) => {
      const { data: existing } = await supabase
        .from('balance')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (existing) {
        const { error } = await supabase
          .from('balance')
          .update({ amount, updated_at: new Date().toISOString() })
          .eq('user_id', user.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('balance')
          .insert({ user_id: user.id, amount })
        if (error) throw error
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['balance'] }),
  })

  return { balance, isLoading, error, updateBalance }
}

export default useBalance
