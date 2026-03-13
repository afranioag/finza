const Card = ({ children, className = '', ...props }) => (
  <div
    className={`bg-primary-800 border border-primary-700 rounded-2xl p-4 ${className}`}
    {...props}
  >
    {children}
  </div>
)

export default Card
