import { useState } from 'react'
import { Wallet, Pencil, Check, X } from 'lucide-react'
import Card from '../ui/Card'
import { formatCurrency } from '../../lib/formatters'
import useBalance from '../../hooks/useBalance'

const BalanceCard = () => {
  const { balance, isLoading, updateBalance } = useBalance()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')

  const handleEdit = () => {
    setValue(balance?.amount ?? 0)
    setEditing(true)
  }

  const handleSave = async () => {
    const parsed = parseFloat(value.toString().replace(',', '.'))
    if (isNaN(parsed)) return
    await updateBalance.mutateAsync(parsed)
    setEditing(false)
  }

  return (
    <Card className="bg-gradient-to-br from-primary-700 to-primary-600 border-primary-500">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-primary-200">
          <Wallet className="w-5 h-5" />
          <span className="text-sm font-medium">Saldo disponível</span>
        </div>
        {!editing && (
          <button
            onClick={handleEdit}
            className="p-1.5 hover:bg-primary-500/30 rounded-lg transition-colors text-primary-200 hover:text-white"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="h-10 bg-primary-600/50 rounded-lg animate-pulse" />
      ) : editing ? (
        <div className="flex items-center gap-2">
          <span className="text-gray-200 font-semibold">R$</span>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 bg-primary-700/60 border border-primary-400 text-white rounded-lg px-3 py-1.5 text-2xl font-bold focus:outline-none focus:border-white"
            autoFocus
          />
          <button
            onClick={handleSave}
            disabled={updateBalance.isPending}
            className="p-2 bg-success-500 hover:bg-success-600 rounded-lg transition-colors"
          >
            <Check className="w-4 h-4 text-white" />
          </button>
          <button
            onClick={() => setEditing(false)}
            className="p-2 hover:bg-primary-500/30 rounded-lg transition-colors text-primary-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <p className="text-3xl font-bold text-white">
          {formatCurrency(balance?.amount ?? 0)}
        </p>
      )}
    </Card>
  )
}

export default BalanceCard
