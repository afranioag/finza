export const CATEGORIES = [
  { value: 'alimentacao', label: 'Alimentação',  icon: 'UtensilsCrossed', color: '#f97316' },
  { value: 'moradia',     label: 'Moradia',       icon: 'Home',            color: '#6366f1' },
  { value: 'transporte',  label: 'Transporte',    icon: 'Car',             color: '#0ea5e9' },
  { value: 'lazer',       label: 'Lazer',         icon: 'Gamepad2',        color: '#a855f7' },
  { value: 'saude',       label: 'Saúde',         icon: 'Heart',           color: '#ef4444' },
  { value: 'outros',      label: 'Outros',        icon: 'MoreHorizontal',  color: '#6b7280' },
]

export const getCategoryByValue = (value) =>
  CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[CATEGORIES.length - 1]
