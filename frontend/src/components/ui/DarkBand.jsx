import React from 'react'

const TONES = {
  green: 'bg-[#003c33] text-white',
  navy: 'bg-[#071829] text-white',
}

export default function DarkBand({ tone = 'green', className = '', innerClassName = '', children, ...props }) {
  const toneClass = TONES[tone] || TONES.green
  return (
    <section className={`${toneClass} ${className}`.trim()} {...props}>
      <div className={`mx-auto max-w-7xl rounded-[22px] ${innerClassName}`.trim()}>
        {children}
      </div>
    </section>
  )
}
