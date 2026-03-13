const Input = ({ label, error, leftIcon: LeftIcon, className = '', ...props }) => (
  <div className="w-full">
    {label && (
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    )}
    <div className="relative">
      {LeftIcon && (
        <LeftIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      )}
      <input
        className={`
          w-full bg-primary-700 border text-gray-50 placeholder-gray-500 rounded-lg
          py-2.5 text-sm focus:outline-none transition-colors
          ${LeftIcon ? 'pl-10 pr-4' : 'px-4'}
          ${error ? 'border-danger-500 focus:border-danger-400' : 'border-primary-600 focus:border-primary-500'}
          ${className}
        `}
        {...props}
      />
    </div>
    {error && <p className="text-danger-400 text-xs mt-1">{error}</p>}
  </div>
)

export default Input
