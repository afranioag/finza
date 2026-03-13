import { TrendingUp, Clock, PiggyBank } from 'lucide-react'
import Card from '../ui/Card'
import { formatCurrency } from '../../lib/formatters'
import useExpenses from '../../hooks/useExpenses'
import useBalance from '../../hooks/useBalance'

const SummaryCards = () => {
  const { expenses, isLoading } = useExpenses()
  const { balance } = useBalance()

  const gastoNoMes = expenses
    .filter((e) => e.is_paid)
    .reduce((acc, e) => acc + Number(e.amount), 0)

  const pendente = expenses
    .filter((e) => !e.is_paid)
    .reduce((acc, e) => acc + Number(e.amount), 0)

  const previsto = gastoNoMes + pendente
  const economia = (balance?.amount ?? 0) - previsto
  const economiaPositiva = economia >= 0

  const items = [
    {
      label: 'Gasto no mês',
      value: gastoNoMes,
      icon: TrendingUp,
      color: 'text-danger-400',
      bg: 'bg-danger-500/10',
    },
    {
      label: 'Previsto no mês',
      value: previsto,
      icon: Clock,
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
    },
    {
      label: 'Economia projetada',
      value: economia,
      icon: PiggyBank,
      color: economiaPositiva ? 'text-success-400' : 'text-danger-400',
      bg: economiaPositiva ? 'bg-success-500/10' : 'bg-danger-500/10',
      signed: true,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {items.map(({ label, value, icon: Icon, color, bg, signed }) => (
        <Card key={label} className="flex items-center gap-3">
          <div className={`${bg} p-2.5 rounded-xl`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-0.5">{label}</p>
            {isLoading ? (
              <div className="h-5 w-20 bg-primary-700 rounded animate-pulse" />
            ) : (
              <p className={`text-base font-bold ${color}`}>
                {signed && economia > 0 ? '+' : ''}
                {formatCurrency(value)}
              </p>
            )}
          </div>
        </Card>
      ))}
    </div>
  )
}

export default SummaryCards
