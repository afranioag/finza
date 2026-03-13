import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import Card from '../ui/Card'
import { CATEGORIES } from '../../utils/categories'
import { formatCurrency } from '../../lib/formatters'
import useExpenses from '../../hooks/useExpenses'

const CategoryChart = () => {
  const { expenses, isLoading } = useExpenses()

  const data = CATEGORIES
    .map((cat) => ({
      name: cat.label,
      value: expenses
        .filter((e) => e.category === cat.value)
        .reduce((acc, e) => acc + Number(e.amount), 0),
      color: cat.color,
    }))
    .filter((d) => d.value > 0)

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-primary-800 border border-primary-600 rounded-xl px-3 py-2 text-sm">
        <p className="text-gray-50 font-semibold">{payload[0].name}</p>
        <p className="text-primary-300">{formatCurrency(payload[0].value)}</p>
      </div>
    )
  }

  return (
    <Card>
      <h3 className="text-base font-semibold text-gray-50 mb-4">Gastos por categoria</h3>
      {isLoading ? (
        <div className="h-48 bg-primary-700/30 rounded-xl animate-pulse" />
      ) : data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
          Nenhum gasto registrado este mês
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span className="text-gray-300 text-xs">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

export default CategoryChart
