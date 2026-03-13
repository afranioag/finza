import { useState, useEffect } from 'react'
import { RefreshCw } from 'lucide-react'
import Modal from './ui/Modal'
import Button from './ui/Button'
import { supabase } from '../lib/supabase'
import useAuthStore from '../store/authStore'
import { formatCurrency } from '../lib/formatters'
import { useQueryClient } from '@tanstack/react-query'

const YearRenewalModal = () => {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const [expenses, setExpenses] = useState([])
  const [checked, setChecked] = useState({})
  const [loading, setLoading] = useState(false)

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const storageKey = `finza_renewal_${year}`

  useEffect(() => {
    if (!user) return
    // Exibir apenas em Janeiro
    if (month !== 1) return
    if (localStorage.getItem(storageKey)) return

    const fetchIndefinite = async () => {
      const { data, error } = await supabase
        .from('fixed_expenses')
        .select('*')
        .eq('user_id', user.id)
        .eq('recurrence_type', 'indefinite')
        .eq('is_active', true)

      if (error || !data?.length) {
        localStorage.setItem(storageKey, 'done')
        return
      }

      setExpenses(data)
      const initial = {}
      data.forEach((e) => { initial[e.id] = true })
      setChecked(initial)
      setIsOpen(true)
    }

    fetchIndefinite()
  }, [user])

  const handleToggle = (id) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleConfirm = async () => {
    setLoading(true)
    const toDeactivate = expenses.filter((e) => !checked[e.id]).map((e) => e.id)

    if (toDeactivate.length > 0) {
      await supabase
        .from('fixed_expenses')
        .update({ is_active: false })
        .in('id', toDeactivate)
        .eq('user_id', user.id)
      queryClient.invalidateQueries({ queryKey: ['fixed_expenses'] })
    }

    localStorage.setItem(storageKey, 'done')
    setLoading(false)
    setIsOpen(false)
  }

  const handleCancel = () => {
    localStorage.setItem(storageKey, 'done')
    setIsOpen(false)
  }

  if (!isOpen) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      title={
        <span className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-primary-400" />
          Renovação Anual — {year}
        </span>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-400">
          Confirme quais despesas fixas deseja manter nos próximos 12 meses:
        </p>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {expenses.map((expense) => (
            <label
              key={expense.id}
              className="flex items-center justify-between p-3 rounded-xl bg-primary-700/40 cursor-pointer hover:bg-primary-700/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={!!checked[expense.id]}
                  onChange={() => handleToggle(expense.id)}
                  className="w-4 h-4 accent-primary-500 cursor-pointer"
                />
                <span className="text-sm text-gray-100">{expense.description}</span>
              </div>
              <span className="text-sm font-semibold text-gray-300">
                {formatCurrency(expense.amount)}
              </span>
            </label>
          ))}
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="ghost" onClick={handleCancel} className="flex-1">
            Cancelar
          </Button>
          <Button onClick={handleConfirm} loading={loading} className="flex-1">
            Confirmar renovação
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default YearRenewalModal
