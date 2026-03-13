import { useState } from 'react'
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import ExpenseList from '../components/expenses/ExpenseList'
import ExpenseFilters from '../components/expenses/ExpenseFilters'
import ExpenseForm from '../components/expenses/ExpenseForm'
import Modal from '../components/ui/Modal'
import useExpenses from '../hooks/useExpenses'
import { formatMonthYear } from '../lib/formatters'

const Transactions = () => {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [filters, setFilters] = useState({ type: '', status: '', category: '' })
  const [editingExpense, setEditingExpense] = useState(null)
  const [cloningExpense, setCloningExpense] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loadingToggleId, setLoadingToggleId] = useState(null)
  const [toastMsg, setToastMsg] = useState('')

  const { expenses, isLoading, togglePaid, deleteExpense } = useExpenses({ year, month })

  const filtered = expenses.filter((e) => {
    if (filters.type && e.type !== filters.type) return false
    if (filters.status === 'paid' && !e.is_paid) return false
    if (filters.status === 'pending' && e.is_paid) return false
    if (filters.category && e.category !== filters.category) return false
    return true
  })

  const navigateMonth = (dir) => {
    let m = month + dir
    let y = year
    if (m > 12) { m = 1; y++ }
    if (m < 1) { m = 12; y-- }
    setMonth(m)
    setYear(y)
  }

  const handleTogglePaid = async (expense) => {
    setLoadingToggleId(expense.id)
    await togglePaid.mutateAsync({ id: expense.id, is_paid: expense.is_paid })
    setLoadingToggleId(null)
  }

  const handleEdit = (expense) => {
    setEditingExpense(expense)
    setCloningExpense(null)
    setShowForm(true)
  }

  const handleClone = (expense) => {
    setCloningExpense(expense)
    setEditingExpense(null)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Excluir esta despesa?')) {
      await deleteExpense.mutateAsync(id)
    }
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingExpense(null)
    setCloningExpense(null)
  }

  const handleCloneSuccess = () => {
    handleCloseForm()
    setToastMsg('Despesa clonada com sucesso')
    setTimeout(() => setToastMsg(''), 3000)
  }

  const monthLabel = formatMonthYear(new Date(year, month - 1))
  const isCloning = !!cloningExpense
  const modalTitle = editingExpense ? 'Editar despesa' : isCloning ? 'Clonar despesa' : 'Nova despesa'

  return (
    <div className="space-y-4">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-success-500 text-white px-4 py-2 rounded-xl shadow-lg text-sm font-medium">
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-50">Transações</h1>
        <Button
          onClick={() => setShowForm(true)}
          size="sm"
          className="hidden md:flex"
        >
          <Plus className="w-4 h-4" /> Nova
        </Button>
      </div>

      {/* Navegação de mês */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => navigateMonth(-1)}
          className="p-2 hover:bg-primary-700 rounded-xl transition-colors text-gray-400 hover:text-gray-50"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-gray-50 font-semibold capitalize min-w-32 text-center">
          {monthLabel}
        </span>
        <button
          onClick={() => navigateMonth(1)}
          className="p-2 hover:bg-primary-700 rounded-xl transition-colors text-gray-400 hover:text-gray-50"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Filtros */}
      <ExpenseFilters filters={filters} onChange={setFilters} />

      {/* Lista */}
      <Card>
        <ExpenseList
          expenses={filtered}
          isLoading={isLoading}
          onTogglePaid={handleTogglePaid}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onClone={handleClone}
          loadingToggleId={loadingToggleId}
        />
      </Card>

      {/* FAB mobile */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-20 right-4 md:hidden bg-primary-500 hover:bg-primary-400 text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-colors z-30"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal de formulário */}
      <Modal
        isOpen={showForm}
        onClose={handleCloseForm}
        title={modalTitle}
      >
        <ExpenseForm
          expense={editingExpense || cloningExpense}
          isClone={isCloning}
          onSuccess={isCloning ? handleCloneSuccess : handleCloseForm}
          defaultDate={`${year}-${String(month).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`}
        />
      </Modal>
    </div>
  )
}

export default Transactions
