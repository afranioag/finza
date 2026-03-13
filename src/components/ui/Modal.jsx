import { useEffect } from 'react'
import { X } from 'lucide-react'

const Modal = ({ isOpen, onClose, title, children, className = '' }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`
        relative bg-primary-800 border border-primary-700 rounded-t-2xl sm:rounded-2xl
        w-full sm:max-w-lg max-h-[90vh] overflow-y-auto
        ${className}
      `}>
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-primary-700">
            <h3 className="text-base font-semibold text-gray-50">{title}</h3>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-primary-700 rounded-lg transition-colors text-gray-400 hover:text-gray-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export default Modal
