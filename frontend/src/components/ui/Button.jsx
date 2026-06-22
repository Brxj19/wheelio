import React from 'react'

const VARIANTS = {
  primary: 'inline-flex items-center justify-center rounded-pill bg-[#17171c] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#0e0e12]',
  secondary: 'inline-flex items-center justify-center border-0 bg-transparent px-0 py-2 text-sm font-medium text-[#17171c] underline decoration-[#d9d9dd] decoration-1 underline-offset-4 transition hover:decoration-[#17171c]',
  'pill-outline': 'inline-flex items-center justify-center rounded-xl border border-[#d9d9dd] bg-white px-3 py-1.5 text-sm font-medium text-[#17171c] transition hover:border-[#17171c]',
}

export default function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  const classes = VARIANTS[variant] || VARIANTS.primary
  return <button type={type} className={`${classes} ${className}`.trim()} {...props} />
}
