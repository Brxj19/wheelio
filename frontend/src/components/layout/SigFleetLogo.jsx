import React from 'react'

export default function WheelioLogo({ className = '', textClassName = 'text-white' }) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <svg
        viewBox="0 0 60 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-10 w-12 shrink-0 overflow-visible"
      >
        <rect x="3" y="3" width="54" height="24" rx="12" fill="#17171c" />
        <path d="M16 18.5C18 13.5 21.8 10.5 27.5 10.5H34.5C39.8 10.5 43.6 13.5 46 18.5H16Z" fill="#ffffff" opacity="0.1" />
        <circle cx="19" cy="20.5" r="2.4" fill="#ffffff" />
        <circle cx="41" cy="20.5" r="2.4" fill="#ffffff" />
        <path d="M18.5 15.2H41.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
        <path d="M25 11.8H35" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
      </svg>
      <span className={`font-display text-xl font-medium tracking-tight ${textClassName}`}>
        <span className="text-[#17171c]">Wheel</span>
        <span className="text-[#17171c]">io</span>
      </span>
    </div>
  )
}
