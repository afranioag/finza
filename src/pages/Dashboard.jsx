import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import BalanceCard from '../components/dashboard/BalanceCard'
import SummaryCards from '../components/dashboard/SummaryCards'
import CategoryChart from '../components/dashboard/CategoryChart'
import useExpenses from '../hooks/useExpenses'
import useAuth from '../hooks/useAuth'
import { formatCurrency, formatDate } from '../lib/formatters'
import { getCategoryByValue } from '../utils/categories'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'

const Dashboard = () => {
  const { user } = useAuth()
  const { expenses, isLoading } = useExpenses()

  const recent = expenses.slice(0, 5)
  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'usuário'

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-50">
          Olá, {firstName} 👋
        </h1>
        <p className="text-gray-400 text-sm mt-0.5">Aqui está o resumo do seu mês</p>
      </div>

      {/* Saldo */}
      <BalanceCard />

      {/* Cards de resumo */}
      <SummaryCards />

      {/* Gráfico */}
      <CategoryChart />

      {/* Últimas transações */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-50">Últimas transações</h3>
          <Link
            to="/transactions"
            className="flex items-center gap-1 text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
          >
            Ver todas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-primary-700/30 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="py-8 text-center text-gray-500 text-sm">
            Nenhuma transação este mês
          </div>
        ) : (
          <div className="space-y-2">
            {recent.map((expense) => {
              const cat = getCategoryByValue(expense.category)
              return (
                <div
                  key={expense.id}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary-700/30 transition-colors"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                    style={{ backgroundColor: cat.color + '25' }}
                  >
                    <span style={{ color: cat.color }}>●</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-50 truncate">{expense.description}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge color={cat.color}>{cat.label}</Badge>
                      <span className="text-gray-500 text-xs">{formatDate(expense.date)}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-danger-400">
                      -{formatCurrency(expense.amount)}
                    </p>
                    <span className={`text-xs ${expense.is_paid ? 'text-success-400' : 'text-yellow-400'}`}>
                      {expense.is_paid ? 'Pago' : 'Pendente'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}

export default Dashboard
