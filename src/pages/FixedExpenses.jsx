import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Modal from '../components/ui/Modal'
import FixedList from '../components/fixed/FixedList'
import useFixedExpenses from '../hooks/useFixedExpenses'
import { CATEGORIES } from '../utils/categories'

const schema = z.object({
  description: z.string().min(2, 'Descrição muito curta'),
  amount: z.coerce.number().positive('Valor inválido'),
  category: z.string().min(1),
  due_day: z.coerce.number().int().min(1).max(31, 'Dia inválido'),
})

const categoryOptions = CATEGORIES.map((c) => ({ value: c.value, label: c.label }))

const FixedExpenses = () => {
  const { fixedExpenses, isLoading, addFixed, updateFixed, toggleActive, deleteFixed } = useFixedExpenses()
  const [editingExpense, setEditingExpense] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { description: '', amount: '', category: 'alimentacao', due_day: '' },
  })

  const handleEdit = (expense) => {
    setEditingExpense(expense)
    reset({
      description: expense.description,
      amount: expense.amount,
      category: expense.category,
      due_day: expense.due_day,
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
    reset({ description: '', amount: '', category: 'alimentacao', due_day: '' })
  }

  const onSubmit = async (data) => {
    if (editingExpense) {
      await updateFixed.mutateAsync({ id: editingExpense.id, ...data })
    } else {
      await addFixed.mutateAsync({ ...data, is_active: true })
    }
    handleClose()
  }

  const activeCount = fixedExpenses.filter((e) => e.is_active).length
  const totalAtivo = fixedExpenses
    .filter((e) => e.is_active)
    .reduce((acc, e) => acc + Number(e.amount), 0)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-50">Despesas Fixas</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {activeCount} ativa{activeCount !== 1 ? 's' : ''} · R$ {totalAtivo.toFixed(2).replace('.', ',')}/mês
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm">
          <Plus className="w-4 h-4" /> Nova
        </Button>
      </div>

      {/* Lista */}
      <Card>
        <FixedList
          expenses={fixedExpenses}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleActive={(e) => toggleActive.mutate({ id: e.id, is_active: e.is_active })}
        />
      </Card>

      {/* FAB mobile */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-20 right-4 md:hidden bg-primary-500 hover:bg-primary-400 text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-colors z-30"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal formulário */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingExpense ? 'Editar despesa fixa' : 'Nova despesa fixa'}
      >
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
          <Button type="submit" loading={isSubmitting} className="w-full">
            {editingExpense ? 'Salvar alterações' : 'Adicionar despesa fixa'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}

export default FixedExpenses
