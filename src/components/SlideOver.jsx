import React from 'react'

export default function SlideOver({ open, title, onClose, children }) {
  return (
    <>
      {/* Backdrop */}
      <div
        className={
          'fixed inset-0 bg-black/30 transition-opacity ' +
          (open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none')
        }
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        className={
          'fixed top-0 right-0 h-full w-full sm:w-[var(--panel-width)] bg-white shadow-xl ' +
          (open ? 'slide-over-enter-active' : 'slide-over-exit-active')
        }
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100"
            aria-label="Close panel"
          >
            ✕
          </button>
        </div>
        <div className="h-[calc(100%-56px)] overflow-y-auto p-4">{children}</div>
      </aside>
    </>
  )
}
