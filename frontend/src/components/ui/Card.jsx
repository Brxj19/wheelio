import React from 'react'

const BASE = 'border border-[#f2f2f2] bg-white shadow-none'
const RADIUS = {
  false: 'rounded-sm',
  true: 'rounded-lg',
}

export default function Card({ media = false, className = '', children, ...props }) {
  return (
    <div className={`${BASE} ${RADIUS[String(Boolean(media))]} ${className}`.trim()} {...props}>
      {children}
    </div>
  )
}
