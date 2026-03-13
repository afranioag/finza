import FixedItem from './FixedItem'

const FixedList = ({ expenses, onEdit, onDelete, onToggleActive, onClone, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-14 bg-primary-700/30 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (expenses.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500 text-sm">
        Nenhuma despesa fixa cadastrada
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {expenses.map((expense) => (
        <FixedItem
          key={expense.id}
          expense={expense}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleActive={onToggleActive}
          onClone={onClone}
        />
      ))}
    </div>
  )
}

export default FixedList
