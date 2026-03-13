import { Pencil, Trash2, Copy, Check } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatCurrency } from '../../lib/formatters'
import { getCategoryByValue } from '../../utils/categories'
import { getInstallmentProgress } from '../../hooks/useFixedExpenses'

const RecurrenceBadge = ({ expense }) => {
  const recType = expense.recurrence_type || 'indefinite'

  if (recType === 'none') return null

  if (recType === 'indefinite') {
    return (
      <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-primary-700 text-gray-400">
        Indefinida
      </span>
    )
  }

  if (recType === 'installment') {
    const progress = getInstallmentProgress(expense)
    if (!progress) return null

    if (progress.isComplete) {
      return (
        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-success-100 text-success-600 font-semibold">
          <Check className="w-3 h-3" /> Concluída
        </span>
      )
    }

    return (
      <div className="flex flex-col gap-0.5 min-w-[64px]">
        <span className="text-xs px-2 py-0.5 rounded-full bg-primary-700 text-primary-200 font-semibold text-center">
          {progress.label} parcelas
        </span>
        <div className="h-1 rounded-full bg-primary-800 overflow-hidden mx-0.5">
          <div
            className="h-full bg-primary-500 rounded-full transition-all"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </div>
    )
  }

  return null
}

const FixedItem = ({ expense, onEdit, onDelete, onToggleActive, onClone }) => {
  const cat = getCategoryByValue(expense.category)

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl transition-colors group ${
      expense.is_active ? 'hover:bg-primary-700/30' : 'opacity-50 hover:bg-primary-700/20'
    }`}>
      {/* Categoria */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: cat.color + '25' }}
      >
        <span style={{ color: cat.color }}>●</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-50 truncate">{expense.description}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <Badge color={cat.color}>{cat.label}</Badge>
          <span className="text-gray-500 text-xs">Vence dia {expense.due_day}</span>
        </div>
        <div className="mt-1">
          <RecurrenceBadge expense={expense} />
        </div>
      </div>

      {/* Valor e ações */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-50">{formatCurrency(expense.amount)}</p>
          <span className={`text-xs ${expense.is_active ? 'text-success-400' : 'text-gray-500'}`}>
            {expense.is_active ? 'Ativa' : 'Inativa'}
          </span>
        </div>

        {/* Toggle ativo */}
        <button
          onClick={() => onToggleActive(expense)}
          className={`relative w-10 h-6 rounded-full transition-colors ${
            expense.is_active ? 'bg-success-500' : 'bg-primary-600'
          }`}
          title={expense.is_active ? 'Desativar' : 'Ativar'}
        >
          <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            expense.is_active ? 'translate-x-5' : 'translate-x-1'
          }`} />
        </button>

        {/* Editar/Clonar/Deletar */}
        <div className="hidden group-hover:flex items-center gap-1">
          <button
            onClick={() => onClone(expense)}
            className="p-1.5 hover:bg-primary-600 rounded-lg transition-colors text-gray-400 hover:text-gray-50"
            title="Clonar"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onEdit(expense)}
            className="p-1.5 hover:bg-primary-600 rounded-lg transition-colors text-gray-400 hover:text-gray-50"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(expense.id)}
            className="p-1.5 hover:bg-danger-500/20 rounded-lg transition-colors text-gray-400 hover:text-danger-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default FixedItem
