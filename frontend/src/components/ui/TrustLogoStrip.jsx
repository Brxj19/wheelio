import React from 'react'

const LOGOS = ['Atlas', 'North', 'Apex', 'Relay', 'Union', 'Vector']

export default function TrustLogoStrip({ caption = 'Trusted by teams shipping with Cohere', className = '' }) {
  return (
    <div className={`px-4 py-section text-center ${className}`.trim()}>
      <p className="font-mono-label text-[#6b6b70]">{caption}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-14 gap-y-6">
        {LOGOS.map((logo) => (
          <span key={logo} className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8c8c91]">
            {logo}
          </span>
        ))}
      </div>
    </div>
  )
}
