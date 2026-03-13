import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { CATEGORIES } from '../../utils/categories'
import useExpenses from '../../hooks/useExpenses'
import useFixedExpenses from '../../hooks/useFixedExpenses'
import { toISODate } from '../../lib/formatters'

const schema = z.object({
  description: z.string().min(2, 'Descrição muito curta'),
  amount: z.coerce.number({ invalid_type_error: 'Valor inválido' }).positive('Valor deve ser positivo'),
  date: z.string().min(1, 'Data obrigatória'),
  category: z.string().min(1, 'Categoria obrigatória'),
  type: z.enum(['fixed', 'sporadic']),
  is_paid: z.boolean(),
  due_day: z.coerce.number().int().min(1).max(31).optional(),
  recurrence_type: z.enum(['indefinite', 'installment', 'none']).optional(),
  total_installments: z.coerce.number().int().min(2).optional(),
})

const categoryOptions = CATEGORIES.map((c) => ({ value: c.value, label: c.label }))
const typeOptions = [
  { value: 'sporadic', label: 'Esporádica' },
  { value: 'fixed', label: 'Fixa' },
]
const recurrenceOptions = [
  { value: 'indefinite', label: 'Indefinida' },
  { value: 'installment', label: 'Parcelada' },
  { value: 'none', label: 'Sem recorrência' },
]

const ExpenseForm = ({ expense, onSuccess, defaultDate, isClone = false }) => {
  const { addExpense, updateExpense } = useExpenses()
  const { createFixedExpense } = useFixedExpenses()
  const isEditing = !!expense && !isClone

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      description: '',
      amount: '',
      date: defaultDate || toISODate(),
      category: 'alimentacao',
      type: 'sporadic',
      is_paid: false,
      due_day: undefined,
      recurrence_type: 'indefinite',
      total_installments: undefined,
    },
  })

  useEffect(() => {
    if (expense) {
      reset({
        description: expense.description,
        amount: expense.amount,
        date: expense.date,
        category: expense.category,
        type: expense.type,
        is_paid: expense.is_paid,
        due_day: undefined,
        recurrence_type: 'indefinite',
        total_installments: undefined,
      })
    }
  }, [expense])

  const type = watch('type')
  const isPaid = watch('is_paid')
  const recurrenceType = watch('recurrence_type')

  const onSubmit = async (data) => {
    if (isEditing) {
      const payload = {
        description: data.description,
        amount: data.amount,
        date: data.date,
        category: data.category,
        type: data.type,
        is_paid: data.is_paid,
      }
      await updateExpense.mutateAsync({ id: expense.id, ...payload })
    } else if (data.type === 'fixed') {
      // Criar template na fixed_expenses + despesa do mês atual
      const fixedPayload = {
        description: data.description,
        amount: data.amount,
        category: data.category,
        due_day: data.due_day || new Date().getDate(),
        is_active: true,
        recurrence_type: data.recurrence_type || 'indefinite',
        total_installments: data.recurrence_type === 'installment' ? data.total_installments : null,
      }
      const fixedExpense = await createFixedExpense.mutateAsync(fixedPayload)
      // Criar despesa do mês atual imediatamente
      await addExpense.mutateAsync({
        description: data.description,
        amount: data.amount,
        date: data.date,
        category: data.category,
        type: 'fixed',
        is_paid: data.is_paid,
        fixed_ref_id: fixedExpense.id,
        installment_number: data.recurrence_type === 'installment' ? 1 : null,
      })
    } else {
      const payload = {
        description: data.description,
        amount: data.amount,
        date: data.date,
        category: data.category,
        type: data.type,
        is_paid: data.is_paid,
      }
      await addExpense.mutateAsync(payload)
    }
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Descrição"
        placeholder="Ex: Supermercado"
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

      <Input
        label="Data"
        type="date"
        error={errors.date?.message}
        {...register('date')}
      />

      <Select
        label="Categoria"
        options={categoryOptions}
        error={errors.category?.message}
        {...register('category')}
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Tipo</label>
          <div className="flex rounded-lg overflow-hidden border border-primary-600">
            {typeOptions.map((opt) => (
              <label
                key={opt.value}
                className={`flex-1 text-center py-2 text-sm cursor-pointer transition-colors ${
                  watch('type') === opt.value
                    ? 'bg-primary-500 text-white font-semibold'
                    : 'bg-primary-700 text-gray-400 hover:text-gray-50'
                }`}
              >
                <input type="radio" value={opt.value} {...register('type')} className="sr-only" />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
          <div className="flex rounded-lg overflow-hidden border border-primary-600">
            {[['false', 'Pendente'], ['true', 'Pago']].map(([val, label]) => (
              <label
                key={val}
                className={`flex-1 text-center py-2 text-sm cursor-pointer transition-colors ${
                  String(isPaid) === val
                    ? val === 'true'
                      ? 'bg-success-500 text-white font-semibold'
                      : 'bg-yellow-500 text-white font-semibold'
                    : 'bg-primary-700 text-gray-400 hover:text-gray-50'
                }`}
              >
                <input
                  type="radio"
                  value={val}
                  {...register('is_paid', { setValueAs: (v) => v === 'true' })}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {type === 'fixed' && (
        <>
          <Input
            label="Dia de vencimento"
            type="number"
            min={1}
            max={31}
            placeholder="Ex: 10"
            error={errors.due_day?.message}
            {...register('due_day')}
          />

          {!isEditing && (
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
                    <input type="radio" value={opt.value} {...register('recurrence_type')} className="sr-only" />
                    {opt.label}
                  </label>
                ))}
              </div>

              {recurrenceType === 'installment' && (
                <div className="mt-3">
                  <Input
                    label="Total de parcelas"
                    type="number"
                    min={2}
                    placeholder="Ex: 12"
                    error={errors.total_installments?.message}
                    {...register('total_installments')}
                  />
                </div>
              )}
            </div>
          )}
        </>
      )}

      <Button type="submit" loading={isSubmitting} className="w-full">
        {isEditing ? 'Salvar alterações' : isClone ? 'Salvar como nova' : 'Adicionar despesa'}
      </Button>
    </form>
  )
}

export default ExpenseForm
