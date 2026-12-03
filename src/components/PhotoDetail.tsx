import { useState } from 'react'
import '../styles/review_queue.css'
import TagChip from './TagChip'
import RequestForm from './RequestForm'
import { photoSrc, type NewPhotoRequest, type Photo } from '../data/mock_data'
import { suggestTags, SUGGESTER_NAME } from '../data/suggest_tags'
import { scoreTags, AUTO_PUBLISH_THRESHOLD } from '../data/tag_confidence'

const SHARE_LINK = 'https://fpg-photos.org/share/'

// Full-page view of one photo, shared by every place a photo can be opened.
//   staff  – the review interface: edit tags, AI suggestions, confirm, share link
//            (Review Queue and staff Browse)
//   public – the same layout, read-only, with Request buttons instead (public Browse, Collections)
export default function PhotoDetail({
  photo,
  allPhotos,
  mode,
  backLabel,
  onBack,
  onConfirm,
  onRequest,
}: {
  photo: Photo
  allPhotos: Photo[]
  mode: 'staff' | 'public'
  backLabel: string
  onBack: () => void
  onConfirm?: (tags: string[]) => void
  onRequest?: (request: NewPhotoRequest) => void // public: request a copy of the photo
}) {
  const staff = mode === 'staff'
  const [tags, setTags] = useState(photo.tags)
  // Computed once per photo, so accepted suggestions stay visible (marked as added).
  const [suggestions] = useState(() => suggestTags(photo, allPhotos))
  const [isPublic, setIsPublic] = useState(false)
  const [requesting, setRequesting] = useState(false)

  // Re-scored as staff edit tags, so they can see when the tags line up with the name.
  const confidence = scoreTags({ ...photo, tags })
  const metadata = [
    ['Uploader', photo.uploader],
    ['Date', photo.date],
    ...(staff
      ? [
          [
            'Tag confidence',
            `${Math.round(confidence.score * 100)}% (auto-publish at ${AUTO_PUBLISH_THRESHOLD * 100}%)`,
          ],
        ]
      : []),
  ]

  const addTag = (t: string) => {
    setTags(prev => (prev.includes(t) ? prev : [...prev, t]))
  }

  const isAdded = (t: string) => tags.some(x => x.toLowerCase() === t.toLowerCase())
  const avgConfidence = suggestions.length
    ? Math.round((suggestions.reduce((sum, s) => sum + s.confidence, 0) / suggestions.length) * 100)
    : 0

  return (
    <div className="review">
      {/* Photo preview */}
      <div className="review-preview">
        <button className="review-back" onClick={onBack}>
          ← {backLabel}
        </button>
        <div className="review-image-wrap">
          <img src={photoSrc(photo)} alt={photo.title} className="review-image" />
          {staff && <span className="review-status">{photo.confirmed ? 'Published' : 'Pending Review'}</span>}
          {!staff && onRequest && (
            <button className="review-request" onClick={() => setRequesting(true)}>
              ✉ Request
            </button>
          )}
        </div>
        {requesting && onRequest && (
          <RequestForm photo={photo} onSubmit={onRequest} onClose={() => setRequesting(false)} />
        )}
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
          {staff && confidence.reasons.length > 0 && (
            <ul className="review-ai-note">
              {confidence.reasons.map(r => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="review-section">
          <h3 className="review-heading">Tags</h3>
          <div className="review-tags">
            {tags.map(t =>
              staff ? (
                <TagChip key={t} label={t} removable onRemove={() => setTags(prev => prev.filter(x => x !== t))} />
              ) : (
                <TagChip key={t} label={t} variant="public" />
              ),
            )}
          </div>
          {staff && (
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
          )}
        </div>

        {staff && suggestions.length > 0 && (
          <div className="review-section">
            <div className="review-ai-heading">
              <h3 className="review-heading">AI-Suggested Tags</h3>
              <span className="review-ai-badge">AI</span>
            </div>
            <div className="review-tags">
              {suggestions.map(({ tag, confidence, reason }) => (
                <button
                  key={tag}
                  onClick={() => addTag(tag)}
                  className={isAdded(tag) ? 'review-ai-tag accepted' : 'review-ai-tag'}
                  title={isAdded(tag) ? 'Already added' : `${Math.round(confidence * 100)}% · ${reason} — click to add`}
                >
                  <TagChip label={`+ ${tag}`} variant="ai" />
                </button>
              ))}
            </div>
            <p className="review-ai-note">
              Avg. confidence: {avgConfidence}% · Model: {SUGGESTER_NAME}
            </p>
          </div>
        )}

        {/* Actions */}
        {!staff && onRequest && (
          <div className="review-actions">
            <button className="review-confirm" onClick={() => setRequesting(true)}>
              ✉ Request this photo
            </button>
          </div>
        )}
        {staff && (
          <div className="review-actions">
            <button onClick={() => onConfirm?.(tags)} className="review-confirm">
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
        )}
      </aside>
    </div>
  )
}
