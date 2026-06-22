import React from 'react'

export default function Section({ className = '', innerClassName = '', children, as: Tag = 'section', ...props }) {
  return (
    <Tag className={`px-4 py-section ${className}`.trim()} {...props}>
      <div className={`mx-auto max-w-7xl ${innerClassName}`.trim()}>
        {children}
      </div>
    </Tag>
  )
}
