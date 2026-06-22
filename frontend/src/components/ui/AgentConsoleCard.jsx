import React from 'react'

export default function AgentConsoleCard({ className = '' }) {
  return (
    <div className={`rounded-[8px] bg-[#17171c] p-6 text-white shadow-none ${className}`.trim()}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3 w-24 rounded-full bg-white/15" />
          <div className="h-8 w-60 rounded-full bg-white/10" />
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/80">Status</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/80">Mode</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/80">Queue</span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[16px] border border-white/10 bg-white/[0.04] p-4">
          <div className="h-3 w-20 rounded-full bg-white/15" />
          <div className="mt-3 space-y-2 rounded-[14px] border border-white/8 bg-white/[0.03] p-4">
            <div className="h-4 w-3/4 rounded-full bg-white/12" />
            <div className="h-4 w-full rounded-full bg-white/10" />
            <div className="h-4 w-5/6 rounded-full bg-white/10" />
          </div>
          <div className="mt-3 flex justify-end">
            <div className="h-9 w-24 rounded-full bg-white/12" />
          </div>
        </div>

        <div className="space-y-3">
          <div className="h-14 rounded-[16px] border border-white/10 bg-white/[0.04]" />
          <div className="h-14 rounded-[16px] border border-white/10 bg-white/[0.04]" />
          <div className="h-24 rounded-[16px] border border-white/10 bg-white/[0.04]" />
        </div>
      </div>

      <div className="mt-5 rounded-[16px] border border-white/10 bg-white/[0.04] p-4">
        <div className="h-3 w-24 rounded-full bg-white/15" />
        <div className="mt-3 h-4 w-4/5 rounded-full bg-white/10" />
        <div className="mt-2 h-4 w-2/3 rounded-full bg-white/10" />
      </div>
    </div>
  )
}
