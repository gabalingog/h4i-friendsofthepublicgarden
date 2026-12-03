import { useState } from 'react'
import './styles/staff_browse.css'
import './styles/requests.css'
import { photoSrc, type Photo, type PhotoRequest, type RequestStatus } from './data/mock_data'

type Filter = 'all' | RequestStatus

// Staff Requests: members of the public asking for a copy of a photo. Staff approve or
// decline each one. Starts from hardcoded fake requests; new ones come from the public
// "Request" button on a photo.
export default function Requests({
  requests,
  photos,
  onSetStatus,
}: {
  requests: PhotoRequest[]
  photos: Photo[]
  onSetStatus: (id: number, status: RequestStatus) => void
}) {
  const [filter, setFilter] = useState<Filter>('pending')

  const shown = requests
    .filter(r => filter === 'all' || r.status === filter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  const count = (s: Filter) => (s === 'all' ? requests.length : requests.filter(r => r.status === s).length)

  return (
    <div className="staff-browse">
      <div className="sb-toolbar">
        <div className="sb-toolbar-row">
          <h1 className="requests-heading">Photo Requests</h1>
          <div className="sb-status">
            {(['pending', 'approved', 'declined', 'all'] as const).map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                aria-pressed={filter === s}
                className={filter === s ? 'sb-status-btn active' : 'sb-status-btn'}
              >
                {s} ({count(s)})
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="requests-list">
        {shown.map(r => {
          const photo = photos.find(p => p.id === r.photoId)
          return (
            <article key={r.id} className="request-card">
              {photo && <img src={photoSrc(photo)} alt={photo.title} className="request-thumb" />}

              <div className="request-body">
                <div className="request-top">
                  <div>
                    <p className="request-name">{r.name}</p>
                    <p className="request-meta">
                      <a href={`mailto:${r.email}`}>{r.email}</a>
                      {r.organization && ` · ${r.organization}`}
                    </p>
                  </div>
                  <span className={`request-status ${r.status}`}>{r.status}</span>
                </div>

                <p className="request-photo">
                  <span className="request-use">{r.use}</span> {photo ? photo.title : 'Photo no longer available'}
                </p>
                <p className="request-message">“{r.message}”</p>

                <div className="request-bottom">
                  <span className="request-date">Requested {r.date}</span>
                  {r.status === 'pending' ? (
                    <div className="request-actions">
                      <button className="request-decline" onClick={() => onSetStatus(r.id, 'declined')}>
                        Decline
                      </button>
                      <button className="request-approve" onClick={() => onSetStatus(r.id, 'approved')}>
                        Approve
                      </button>
                    </div>
                  ) : (
                    <button className="request-undo" onClick={() => onSetStatus(r.id, 'pending')}>
                      Move back to pending
                    </button>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {shown.length === 0 && <p className="sb-empty">No {filter === 'all' ? '' : filter} requests.</p>}
    </div>
  )
}
