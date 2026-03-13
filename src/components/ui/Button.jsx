const variants = {
  primary: 'bg-primary-500 hover:bg-primary-400 text-white',
  secondary: 'bg-primary-700 hover:bg-primary-600 text-gray-50 border border-primary-600',
  danger: 'bg-danger-500 hover:bg-danger-600 text-white',
  ghost: 'hover:bg-primary-700 text-gray-300 hover:text-gray-50',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
}

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) => (
  <button
    disabled={disabled || loading}
    className={`
      inline-flex items-center justify-center gap-2 font-semibold rounded-lg
      transition-colors disabled:opacity-60 disabled:cursor-not-allowed
      ${variants[variant]} ${sizes[size]} ${className}
    `}
    {...props}
  >
    {loading && (
      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
    )}
    {children}
  </button>
)

export default Button
