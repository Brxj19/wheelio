import React from 'react'

export default function Field({ label, helper, className = '', inputClassName = '', ...props }) {
  return (
    <label className={className}>
      <span className="label">{label}</span>
      <input className={`input mt-2 ${inputClassName}`.trim()} {...props} />
      {helper ? <p className="mt-2 text-xs text-[#616161]">{helper}</p> : null}
    </label>
  )
}
