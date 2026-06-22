import React, { memo, useState } from 'react'
import { Star } from 'lucide-react'

function ReviewCard({ review }) {
  const [expanded, setExpanded] = useState(false)
  const body = review.body || ''
  const shouldCollapse = body.length > 200
  const visibleBody = shouldCollapse && !expanded ? `${body.slice(0, 200)}...` : body
  const name = review.reviewer_name || 'Wheelio user'

  return (
    <article className="rounded-[16px] border border-hairline bg-white p-5">
      <div className="flex items-start gap-3">
        {review.reviewer_photo ? (
          <img src={review.reviewer_photo} alt={`${name} profile photo`} loading="lazy" decoding="async" width="40" height="40" className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <div className="grid h-10 w-10 place-items-center rounded-full bg-soft-stone font-black text-muted">{initials(name)}</div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-primary">{name}</h3>
            <span className="rounded-full bg-pale-green px-2 py-1 text-xs font-semibold text-deep-green">Verified Trip</span>
          </div>
          <p className="mt-1 text-sm font-medium text-muted">{monthLabel(review.created_at)}</p>
        </div>
      </div>

      <div className="mt-4 flex gap-1" aria-label={`${review.rating} stars`}>
        {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={18} className={star <= review.rating ? 'fill-deep-green text-deep-green' : 'text-hairline'} />)}
      </div>
      {review.title && <h4 className="mt-3 text-lg font-semibold text-primary">{review.title}</h4>}
      <p className="mt-2 whitespace-pre-wrap font-normal leading-7 text-body-muted">{visibleBody}</p>
      {shouldCollapse && <button onClick={() => setExpanded((value) => !value)} className="mt-2 text-sm font-semibold text-primary">{expanded ? 'Show less' : 'Read more'}</button>}

      {review.manager_reply && (
        <div className="mt-5 border-l-4 border-deep-green bg-soft-stone p-4">
          <p className="font-semibold text-primary">Response from {review.manager_name || 'Manager'}</p>
          <p className="mt-2 whitespace-pre-wrap text-sm font-normal text-body-muted">{review.manager_reply}</p>
          <p className="mt-2 text-xs font-medium text-muted">{monthLabel(review.manager_replied_at)}</p>
        </div>
      )}
    </article>
  )
}

export default memo(ReviewCard)

function initials(name) {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

function monthLabel(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}
