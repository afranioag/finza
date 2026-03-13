import { Pencil, Trash2, Check, Copy } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatCurrency, formatDate } from '../../lib/formatters'
import { getCategoryByValue } from '../../utils/categories'

const ExpenseItem = ({ expense, onTogglePaid, onEdit, onDelete, onClone, loadingToggle }) => {
  const cat = getCategoryByValue(expense.category)

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary-700/30 transition-colors group">
      {/* Categoria icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
        style={{ backgroundColor: cat.color + '25' }}
      >
        <span style={{ color: cat.color }}>●</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-50 truncate">{expense.description}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <Badge color={cat.color}>{cat.label}</Badge>
          <span className="text-gray-500 text-xs">{formatDate(expense.date)}</span>
          {expense.type === 'fixed' && (
            <span className="text-xs text-primary-300 bg-primary-700/50 px-1.5 py-0.5 rounded">Fixa</span>
          )}
        </div>
      </div>

      {/* Valor e ações */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="text-right">
          <p className="text-sm font-semibold text-danger-400">
            -{formatCurrency(expense.amount)}
          </p>
          <span className={`text-xs ${expense.is_paid ? 'text-success-400' : 'text-yellow-400'}`}>
            {expense.is_paid ? 'Pago' : 'Pendente'}
          </span>
        </div>

        {/* Toggle pago */}
        <button
          onClick={() => onTogglePaid(expense)}
          disabled={loadingToggle}
          className={`
            w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all
            ${expense.is_paid
              ? 'border-success-500 bg-success-500/20 text-success-400'
              : 'border-primary-600 hover:border-primary-400 text-transparent hover:text-primary-400'}
          `}
          title={expense.is_paid ? 'Marcar como pendente' : 'Marcar como pago'}
        >
          <Check className="w-3.5 h-3.5" />
        </button>

        {/* Clonar/Editar/Deletar (visível no hover) */}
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

export default ExpenseItem
