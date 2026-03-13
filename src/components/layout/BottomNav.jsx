import { NavLink } from 'react-router-dom'
import { LayoutDashboard, List, Plus, Settings } from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Início', end: true },
  { to: '/transactions', icon: List, label: 'Transações' },
  { to: '/add', icon: Plus, label: 'Adicionar', highlight: true },
  { to: '/fixed', icon: Settings, label: 'Fixas' },
]

const BottomNav = () => (
  <nav className="fixed bottom-0 left-0 right-0 bg-primary-950 border-t border-primary-800 flex md:hidden z-40">
    {navItems.map(({ to, icon: Icon, label, end, highlight }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        className={({ isActive }) => `
          flex-1 flex flex-col items-center justify-center py-3 gap-0.5 transition-colors
          ${highlight
            ? 'text-white'
            : isActive
              ? 'text-primary-400'
              : 'text-gray-500 hover:text-gray-300'}
        `}
      >
        {highlight ? (
          <div className="bg-primary-500 hover:bg-primary-400 p-3 rounded-2xl -mt-6 mb-1 shadow-lg transition-colors">
            <Icon className="w-6 h-6 text-white" />
          </div>
        ) : (
          <Icon className="w-5 h-5" />
        )}
        <span className="text-xs font-medium">{label}</span>
      </NavLink>
    ))}
  </nav>
)

export default BottomNav
