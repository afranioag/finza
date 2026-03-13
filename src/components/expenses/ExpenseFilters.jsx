import { CATEGORIES } from '../../utils/categories'
import Select from '../ui/Select'

const typeOptions = [
  { value: '', label: 'Todos os tipos' },
  { value: 'fixed', label: 'Fixas' },
  { value: 'sporadic', label: 'Esporádicas' },
]

const statusOptions = [
  { value: '', label: 'Todos os status' },
  { value: 'paid', label: 'Pagas' },
  { value: 'pending', label: 'Pendentes' },
]

const categoryOptions = [
  { value: '', label: 'Todas as categorias' },
  ...CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
]

const ExpenseFilters = ({ filters, onChange }) => (
  <div className="grid grid-cols-3 gap-2">
    <Select
      options={typeOptions}
      value={filters.type}
      onChange={(e) => onChange({ ...filters, type: e.target.value })}
    />
    <Select
      options={statusOptions}
      value={filters.status}
      onChange={(e) => onChange({ ...filters, status: e.target.value })}
    />
    <Select
      options={categoryOptions}
      value={filters.category}
      onChange={(e) => onChange({ ...filters, category: e.target.value })}
    />
  </div>
)

export default ExpenseFilters
