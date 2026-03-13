export const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0)

export const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-')
  return new Intl.DateTimeFormat('pt-BR').format(new Date(year, month - 1, day))
}

export const formatMonthYear = (date = new Date()) =>
  new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date)

export const toISODate = (date = new Date()) =>
  date.toISOString().split('T')[0]
