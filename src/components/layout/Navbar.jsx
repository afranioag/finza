import { NavLink } from 'react-router-dom'
import { LayoutDashboard, List, Plus, Settings, TrendingDown, LogOut } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/transactions', icon: List, label: 'Transações' },
  { to: '/add', icon: Plus, label: 'Adicionar' },
  { to: '/fixed', icon: Settings, label: 'Despesas Fixas' },
]

const Navbar = () => {
  const { user, signOut } = useAuth()

  return (
    <aside className="hidden md:flex flex-col w-64 bg-primary-950 border-r border-primary-800 min-h-screen p-4">
      {/* Logo */}
      <div className="flex items-center gap-3 px-2 py-4 mb-6">
        <div className="bg-primary-500 p-2 rounded-xl">
          <TrendingDown className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold text-gray-50">Finza</span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors font-medium text-sm
              ${isActive
                ? 'bg-primary-700 text-primary-300'
                : 'text-gray-400 hover:bg-primary-800 hover:text-gray-50'}
            `}
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="border-t border-primary-800 pt-4 mt-4">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium text-gray-50 truncate">
            {user?.user_metadata?.full_name || 'Usuário'}
          </p>
          <p className="text-xs text-gray-400 truncate">{user?.email}</p>
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-gray-400 hover:bg-primary-800 hover:text-danger-400 transition-colors text-sm font-medium"
        >
          <LogOut className="w-5 h-5" />
          Sair
        </button>
      </div>
    </aside>
  )
}

export default Navbar
