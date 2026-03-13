import { useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card'
import ExpenseForm from '../components/expenses/ExpenseForm'
import { toISODate } from '../lib/formatters'

const AddExpense = () => {
  const navigate = useNavigate()

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h1 className="text-2xl font-bold text-gray-50">Nova despesa</h1>
      <Card>
        <ExpenseForm
          onSuccess={() => navigate('/transactions')}
          defaultDate={toISODate()}
        />
      </Card>
    </div>
  )
}

export default AddExpense
