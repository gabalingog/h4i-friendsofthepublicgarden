import '../styles/photo_masonry.css'
import TagChip from './TagChip'
import { photoSrc, type Photo } from '../data/mock_data'

// Masonry grid of photos: title, tags and a Download button show on hover.
// Clicking (or Enter/Space) opens the photo. Used by public Browse and Collections.
export default function PhotoMasonry({
  photos,
  onOpen,
  showStatus = false,
}: {
  photos: Photo[]
  onOpen: (id: number) => void
  showStatus?: boolean // staff: mark photos still awaiting review
}) {
  return (
    <div className="masonry">
      {photos.map(photo => (
        <div
          key={photo.id}
          className="masonry-item"
          role="button"
          tabIndex={0}
          onClick={() => onOpen(photo.id)}
          onKeyDown={e => {
            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              onOpen(photo.id)
            }
          }}
        >
          <img src={photoSrc(photo)} alt={photo.title} className="masonry-image" />
          {showStatus && !photo.confirmed && <span className="masonry-badge">Needs Review</span>}
          <div className="masonry-overlay">
            <p className="masonry-title">{photo.title}</p>
            <div className="masonry-footer">
              <div className="masonry-tags">
                {photo.tags.slice(0, 2).map(t => (
                  <TagChip key={t} label={t} variant="public" />
                ))}
              </div>
              <a
                href={photoSrc(photo)}
                download={photo.unsplash}
                className="download-btn"
                onClick={e => e.stopPropagation()}
              >
                ↓ Download
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
