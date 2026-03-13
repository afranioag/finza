const Select = ({ label, error, options = [], className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    )}
    <select
      className={`
        w-full bg-primary-700 border text-gray-50 rounded-lg px-4 py-2.5 text-sm
        focus:outline-none transition-colors appearance-none cursor-pointer
        ${error ? 'border-danger-500 focus:border-danger-400' : 'border-primary-600 focus:border-primary-500'}
        ${className}
      `}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {error && <p className="text-danger-400 text-xs mt-1">{error}</p>}
  </div>
)

export default Select
