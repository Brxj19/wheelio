import React, { useState } from 'react'
import { X } from 'lucide-react'

export default function AnnouncementBar({ message, linkLabel, href, className = '' }) {
  const [open, setOpen] = useState(true)

  if (!open) return null

  return (
    <div className={`relative flex h-9 items-center justify-center bg-[#000000] px-4 text-white ${className}`.trim()}>
      <p className="text-[12px] font-medium leading-none">
        {message}
        {linkLabel ? (
          <>
            {' '}
            <a href={href} className="underline underline-offset-2">
              {linkLabel}
            </a>
          </>
        ) : null}
      </p>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="absolute right-2 grid h-7 w-7 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
        aria-label="Dismiss announcement"
      >
        <X size={16} />
      </button>
    </div>
  )
}
