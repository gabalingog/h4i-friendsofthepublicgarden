import { useState } from 'react'
import './styles/staff_browse.css'
import './styles/review_queue.css'
import TagChip from './components/TagChip'
import { unsplashUrl, type Photo } from './data/mock_data'

// Placeholder until real Vision results are hooked up.
// TODO: replace with real Google Vision suggestions for each photo.
const AI_TAGS = ['Boston Common', 'Public Garden', 'Trees', 'Spring']
const SHARE_LINK = 'https://fpg-photos.org/share/'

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
      <ReviewDetail
        key={selected.id}
        photo={selected}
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
              <img src={unsplashUrl(photo.unsplash, 400, 300)} alt={photo.title} className="sb-card-image" />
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

function ReviewDetail({
  photo,
  onBack,
  onConfirm,
}: {
  photo: Photo
  onBack: () => void
  onConfirm: (tags: string[]) => void
}) {
  const [tags, setTags] = useState(photo.tags)
  const [accepted, setAccepted] = useState<string[]>([])
  const [isPublic, setIsPublic] = useState(false)

  const metadata = [
    ['Uploader', photo.uploader],
    ['Date', photo.date],
  ]

  const addTag = (t: string) => {
    setTags(prev => (prev.includes(t) ? prev : [...prev, t]))
  }

  const acceptAiTag = (t: string) => {
    addTag(t)
    setAccepted(prev => [...prev, t])
  }

  return (
    <div className="review">
      {/* Photo preview */}
      <div className="review-preview">
        <button className="review-back" onClick={onBack}>← Back to queue</button>
        <div className="review-image-wrap">
          <img src={unsplashUrl(photo.unsplash, 1200, 800)} alt={photo.title} className="review-image" />
          <span className="review-status">Pending Review</span>
        </div>
      </div>

      {/* Metadata panel */}
      <aside className="review-panel">
        <div className="review-section">
          <h2 className="review-title">{photo.title}</h2>
          <p className="review-file">{photo.unsplash}</p>
        </div>

        <div className="review-section">
          <h3 className="review-heading">Metadata</h3>
          <div className="review-meta">
            {metadata.map(([k, v]) => (
              <div key={k} className="review-meta-row">
                <span className="review-meta-key">{k}</span>
                <span className="review-meta-value">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="review-section">
          <h3 className="review-heading">Tags</h3>
          <div className="review-tags">
            {tags.map(t => (
              <TagChip key={t} label={t} removable onRemove={() => setTags(prev => prev.filter(x => x !== t))} />
            ))}
          </div>
          <input
            type="text"
            placeholder="Add a tag…"
            className="review-tag-input"
            onKeyDown={e => {
              const value = e.currentTarget.value.trim()
              if (e.key === 'Enter' && value) {
                addTag(value)
                e.currentTarget.value = ''
              }
            }}
          />
        </div>

        {AI_TAGS.length > 0 && (
            <div className="review-section">
            <div className="review-ai-heading">
              <h3 className="review-heading">AI-Suggested Tags</h3>
              <span className="review-ai-badge">AI</span>
            </div>
            <div className="review-tags">
              {AI_TAGS.map(t => (
                <button
                  key={t}
                  onClick={() => acceptAiTag(t)}
                  className={accepted.includes(t) ? 'review-ai-tag accepted' : 'review-ai-tag'}
                  title={accepted.includes(t) ? 'Already added' : 'Click to add'}
                >
                  <TagChip label={`+ ${t}`} variant="ai" />
                </button>
              ))}
            </div>
            {/* TODO: show the real confidence and model name from Vision */}
            <p className="review-ai-note">Confidence: 94% · Model: FPG-Vision v2</p>
          </div>
        )}

        {/* Actions */}
        <div className="review-actions">
          <button onClick={() => onConfirm(tags)} className="review-confirm">
            Confirm Tags
          </button>

          <div className="review-public">
            <div>
              <p className="review-public-title">Make Public</p>
              <p className="review-public-text">Generate shareable link</p>
            </div>
            <button
              onClick={() => setIsPublic(v => !v)}
              className={isPublic ? 'toggle on' : 'toggle'}
              role="switch"
              aria-checked={isPublic}
              aria-label="Make public"
            >
              <span className="toggle-knob" />
            </button>
          </div>

          {isPublic && (
            <div className="review-share">
              <span className="review-share-label">Share link</span>
              {SHARE_LINK}
              {photo.id}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}