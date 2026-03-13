import ExpenseItem from './ExpenseItem'

const ExpenseList = ({ expenses, onTogglePaid, onEdit, onDelete, onClone, isLoading, loadingToggleId }) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 bg-primary-700/30 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (expenses.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500 text-sm">
        Nenhuma despesa encontrada
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {expenses.map((expense) => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          onTogglePaid={onTogglePaid}
          onEdit={onEdit}
          onDelete={onDelete}
          onClone={onClone}
          loadingToggle={loadingToggleId === expense.id}
        />
      ))}
    </div>
  )
}

export default ExpenseList
