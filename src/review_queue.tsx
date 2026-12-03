import { useState } from 'react'
import './styles/staff_browse.css'
import './styles/review_queue.css'
import TagChip from './components/TagChip'
import PhotoDetail from './components/PhotoDetail'
import { photoSrc, type Photo } from './data/mock_data'

type Props = {
  photos: Photo[]
  onConfirm: (id: number, tags: string[]) => void
}

// Review Queue: a grid of unconfirmed photos. Click one to review it; confirming it
// marks it confirmed (so it shows on the public portal) and it leaves the queue.
export default function ReviewQueue({ photos, onConfirm }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const queue = photos.filter(p => !p.confirmed)
  const selected = queue.find(p => p.id === selectedId)

  if (selected) {
    return (
      <PhotoDetail
        key={selected.id}
        photo={selected}
        allPhotos={photos}
        mode="staff"
        backLabel="Back to queue"
        onBack={() => setSelectedId(null)}
        onConfirm={tags => {
          onConfirm(selected.id, tags)
          setSelectedId(null)
        }}
      />
    )
  }

  return (
    <div className="staff-browse">
      <div className="sb-stats">
        <span><strong>{queue.length}</strong> awaiting review</span>
      </div>

      <div className="sb-grid">
        {queue.map(photo => (
          <button key={photo.id} className="sb-card" onClick={() => setSelectedId(photo.id)}>
            <div className="sb-card-image-wrap">
              <img src={photoSrc(photo)} alt={photo.title} className="sb-card-image" />
              <span className="sb-badge">Needs Review</span>
              <div className="sb-card-shade" />
            </div>
            <div className="sb-card-body">
              <p className="sb-card-title">{photo.title}</p>
              <div className="sb-card-tags">
                {photo.tags.slice(0, 2).map(t => (
                  <TagChip key={t} label={t} />
                ))}
                {photo.tags.length > 2 && <span className="sb-card-more">+{photo.tags.length - 2}</span>}
              </div>
              <p className="sb-card-meta">
                {photo.uploader} · {photo.date}
              </p>
            </div>
          </button>
        ))}
      </div>

      {queue.length === 0 && <p className="sb-empty">All caught up — nothing to review.</p>}
    </div>
  )
}
