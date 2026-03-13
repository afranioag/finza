import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import BottomNav from './BottomNav'
import useAuth from '../../hooks/useAuth'
import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

const AppLayout = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  // Replicar despesas fixas ao login
  useEffect(() => {
    if (!user) return
    const now = new Date()
    const key = `finza_replicated_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    if (localStorage.getItem(key)) return

    const replicateFixedExpenses = async () => {
      const { data: fixedExpenses, error } = await supabase
        .from('fixed_expenses')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)

      if (error || !fixedExpenses?.length) return

      const firstDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        .toISOString().split('T')[0]

      const { data: existing } = await supabase
        .from('expenses')
        .select('fixed_ref_id')
        .eq('user_id', user.id)
        .eq('type', 'fixed')
        .gte('date', firstDay)
        .lte('date', lastDay)

      const existingRefs = new Set((existing || []).map((e) => e.fixed_ref_id))

      const toInsert = fixedExpenses
        .filter((fe) => !existingRefs.has(fe.id))
        .map((fe) => {
          const dueDay = Math.min(
            fe.due_day,
            new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
          )
          return {
            user_id: user.id,
            description: fe.description,
            amount: fe.amount,
            date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(dueDay).padStart(2, '0')}`,
            category: fe.category,
            type: 'fixed',
            is_paid: false,
            fixed_ref_id: fe.id,
          }
        })

      if (toInsert.length > 0) {
        await supabase.from('expenses').insert(toInsert)
        queryClient.invalidateQueries({ queryKey: ['expenses'] })
      }

      localStorage.setItem(key, '1')
    }

    replicateFixedExpenses()
  }, [user])

  return (
    <div className="flex min-h-screen bg-primary-900">
      <Navbar />
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <div className="max-w-4xl mx-auto p-4 md:p-6">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  )
}

export default AppLayout
