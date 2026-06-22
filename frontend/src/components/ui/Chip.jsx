import React from 'react'

const VARIANTS = {
  active: 'inline-flex items-center rounded-sm border border-[#ff7759] bg-[#ff7759] px-3 py-1 text-xs font-medium text-[#17171c]',
  inactive: 'inline-flex items-center rounded-sm border border-[#ff7759] bg-[#ffad9b]/15 px-3 py-1 text-xs font-medium text-[#ff7759]',
}

export default function Chip({ active = false, className = '', children, ...props }) {
  const classes = active ? VARIANTS.active : VARIANTS.inactive
  return (
    <span className={`${classes} ${className}`.trim()} {...props}>
      {children}
    </span>
  )
}
