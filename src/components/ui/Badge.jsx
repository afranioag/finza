const Badge = ({ children, color, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${className}`}
    style={color ? { backgroundColor: color + '20', color } : undefined}
  >
    {children}
  </span>
)

export default Badge
