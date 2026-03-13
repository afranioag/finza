import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, ChevronDown, ChevronRight } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Modal from '../components/ui/Modal'
import FixedList from '../components/fixed/FixedList'
import useFixedExpenses from '../hooks/useFixedExpenses'
import { CATEGORIES } from '../utils/categories'
import { formatCurrency } from '../lib/formatters'

const schema = z.object({
  description: z.string().min(2, 'Descrição muito curta'),
  amount: z.coerce.number().positive('Valor inválido'),
  category: z.string().min(1),
  due_day: z.coerce.number().int().min(1).max(31, 'Dia inválido'),
  recurrence_type: z.enum(['indefinite', 'installment', 'none']).default('indefinite'),
  total_installments: z.coerce.number().int().min(2).optional(),
})

const categoryOptions = CATEGORIES.map((c) => ({ value: c.value, label: c.label }))

const recurrenceOptions = [
  { value: 'indefinite', label: 'Indefinida' },
  { value: 'installment', label: 'Parcelada' },
  { value: 'none', label: 'Sem recorrência' },
]

const defaultValues = { description: '', amount: '', category: 'alimentacao', due_day: '', recurrence_type: 'indefinite', total_installments: '' }

const FixedExpenses = () => {
  const { fixedExpenses, isLoading, addFixed, updateFixed, toggleActive, deleteFixed } = useFixedExpenses()
  const [editingExpense, setEditingExpense] = useState(null)
  const [cloningExpense, setCloningExpense] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const recurrenceType = watch('recurrence_type')

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  const handleEdit = (expense) => {
    setEditingExpense(expense)
    setCloningExpense(null)
    reset({
      description: expense.description,
      amount: expense.amount,
      category: expense.category,
      due_day: expense.due_day,
      recurrence_type: expense.recurrence_type || 'indefinite',
      total_installments: expense.total_installments || '',
    })
    setShowForm(true)
  }

  const handleClone = (expense) => {
    setCloningExpense(expense)
    setEditingExpense(null)
    reset({
      description: expense.description,
      amount: expense.amount,
      category: expense.category,
      due_day: expense.due_day,
      recurrence_type: expense.recurrence_type || 'indefinite',
      total_installments: expense.total_installments || '',
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Excluir esta despesa fixa?')) {
      await deleteFixed.mutateAsync(id)
    }
  }

  const handleClose = () => {
    setShowForm(false)
    setEditingExpense(null)
    setCloningExpense(null)
    reset(defaultValues)
  }

  const onSubmit = async (data) => {
    const payload = {
      description: data.description,
      amount: data.amount,
      category: data.category,
      due_day: data.due_day,
      recurrence_type: data.recurrence_type,
      total_installments: data.recurrence_type === 'installment' ? data.total_installments : null,
      current_installment: data.recurrence_type === 'installment' ? 0 : null,
    }

    if (editingExpense) {
      await updateFixed.mutateAsync({ id: editingExpense.id, ...payload })
    } else {
      await addFixed.mutateAsync({ ...payload, is_active: true })
      if (cloningExpense) {
        showToast('Despesa clonada com sucesso')
      }
    }
    handleClose()
  }

  // Agrupamento: Ativas / Concluídas
  const activeExpenses = fixedExpenses
    .filter((e) => e.is_active)
    .sort((a, b) => (a.due_day || 0) - (b.due_day || 0))

  const completedExpenses = fixedExpenses.filter(
    (e) =>
      !e.is_active &&
      e.recurrence_type === 'installment' &&
      e.current_installment >= e.total_installments
  )

  const activeCount = activeExpenses.length
  const totalAtivo = activeExpenses.reduce((acc, e) => acc + Number(e.amount), 0)

  const modalTitle = editingExpense
    ? 'Editar despesa fixa'
    : cloningExpense
    ? 'Clonar despesa fixa'
    : 'Nova despesa fixa'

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
        <div>
          <h1 className="text-2xl font-bold text-gray-50">Despesas Fixas</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {activeCount} ativa{activeCount !== 1 ? 's' : ''} · {formatCurrency(totalAtivo)}/mês
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm">
          <Plus className="w-4 h-4" /> Nova
        </Button>
      </div>

      {/* Seção Ativas */}
      <Card>
        <div className="mb-2 px-1">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Ativas</span>
        </div>
        <FixedList
          expenses={activeExpenses}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleActive={(e) => toggleActive.mutate({ id: e.id, is_active: e.is_active })}
          onClone={handleClone}
        />
      </Card>

      {/* Seção Concluídas (colapsada por padrão) */}
      {completedExpenses.length > 0 && (
        <Card>
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className="flex items-center gap-2 w-full text-left mb-2 px-1"
          >
            {showCompleted ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Concluídas ({completedExpenses.length})
            </span>
          </button>
          {showCompleted && (
            <FixedList
              expenses={completedExpenses}
              isLoading={false}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleActive={(e) => toggleActive.mutate({ id: e.id, is_active: e.is_active })}
              onClone={handleClone}
            />
          )}
        </Card>
      )}

      {/* FAB mobile */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-20 right-4 md:hidden bg-primary-500 hover:bg-primary-400 text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-colors z-30"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal formulário */}
      <Modal isOpen={showForm} onClose={handleClose} title={modalTitle}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Descrição"
            placeholder="Ex: Aluguel"
            error={errors.description?.message}
            {...register('description')}
          />
          <Input
            label="Valor (R$)"
            type="number"
            step="0.01"
            placeholder="0,00"
            error={errors.amount?.message}
            {...register('amount')}
          />
          <Select
            label="Categoria"
            options={categoryOptions}
            error={errors.category?.message}
            {...register('category')}
          />
          <Input
            label="Dia de vencimento"
            type="number"
            min={1}
            max={31}
            placeholder="Ex: 5"
            error={errors.due_day?.message}
            {...register('due_day')}
          />

          {/* Recorrência */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Recorrência</label>
            <div className="flex rounded-lg overflow-hidden border border-primary-600">
              {recurrenceOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex-1 text-center py-2 text-xs cursor-pointer transition-colors ${
                    recurrenceType === opt.value
                      ? 'bg-primary-500 text-white font-semibold'
                      : 'bg-primary-700 text-gray-400 hover:text-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    value={opt.value}
                    {...register('recurrence_type')}
                    className="sr-only"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {recurrenceType === 'installment' && (
            <Input
              label="Total de parcelas"
              type="number"
              min={2}
              placeholder="Ex: 12"
              error={errors.total_installments?.message}
              {...register('total_installments')}
            />
          )}

          <Button type="submit" loading={isSubmitting} className="w-full">
            {editingExpense ? 'Salvar alterações' : cloningExpense ? 'Salvar como nova' : 'Adicionar despesa fixa'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}

export default FixedExpenses
