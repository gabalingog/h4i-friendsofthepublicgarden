import { useState } from 'react'
import './styles/collections.css'
import './styles/staff_browse.css'
import PhotoDetail from './components/PhotoDetail'
import PhotoMasonry from './components/PhotoMasonry'
import RequestForm from './components/RequestForm'
import { COLLECTIONS, collectionPhotos, locationCode, photoSrc, type NewPhotoRequest, type Photo } from './data/mock_data'

const newestFirst = (a: Photo, b: Photo) => b.date.localeCompare(a.date)

// Collections: one per park location, filled from the code at the start of each photo's
// file name (PG / BC / CAM). Used by both portals: the public one only sees published photos.
export default function Collections({
  photos,
  staff,
  onConfirm,
  onRequest,
}: {
  photos: Photo[]
  staff: boolean
  onConfirm?: (id: number, tags: string[]) => void
  onRequest?: (request: NewPhotoRequest) => void // public only
}) {
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [openPhotoId, setOpenPhotoId] = useState<number | null>(null)
  const [requestingFeatured, setRequestingFeatured] = useState(false)

  const visible = (staff ? photos : photos.filter(p => p.confirmed)).slice().sort(newestFirst)
  const selected = COLLECTIONS.find(c => c.code === selectedCode)

  // One photo, opened from a collection: staff get the review interface, the public the
  // read-only view with Request (same as each portal's Browse page).
  const openPhoto = selected && visible.find(p => p.id === openPhotoId)
  if (selected && openPhoto) {
    return (
      <PhotoDetail
        key={openPhoto.id}
        photo={openPhoto}
        allPhotos={photos}
        mode={staff ? 'staff' : 'public'}
        backLabel={`Back to ${selected.name}`}
        onBack={() => setOpenPhotoId(null)}
        onConfirm={tags => {
          onConfirm?.(openPhoto.id, tags)
          setOpenPhotoId(null)
        }}
        onRequest={staff ? undefined : onRequest}
      />
    )
  }

  // One collection's photos
  if (selected) {
    const inCollection = collectionPhotos(selected.code, visible)
    return (
      <div className="collections">
        <div className="collections-header">
          <button className="collections-back" onClick={() => setSelectedCode(null)}>
            ← All collections
          </button>
          <h1 className="collections-title">{selected.name}</h1>
          <p className="collections-subtitle">
            {selected.description} · {inCollection.length} {inCollection.length === 1 ? 'photo' : 'photos'}
          </p>
        </div>

        <div className="collections-photos">
          <PhotoMasonry
            photos={inCollection}
            onOpen={setOpenPhotoId}
            onRequest={staff ? undefined : onRequest}
            showStatus={staff}
          />
        </div>
        {inCollection.length === 0 && <p className="sb-empty">No photos in this collection yet.</p>}
      </div>
    )
  }

  // Newest photo across all collections, shown as the featured photo.
  const featured = visible.find(p => locationCode(p))
  const featuredCollection = featured && COLLECTIONS.find(c => c.code === locationCode(featured))

  return (
    <div className="collections">
      <div className="collections-header">
        <h1 className="collections-title">Collections</h1>
        <p className="collections-subtitle">
          Photos from the archive grouped by park: the Public Garden, Boston Common, and the Commonwealth Avenue Mall.
        </p>
      </div>

      <div className="collections-grid">
        {COLLECTIONS.map(col => {
          const inCollection = collectionPhotos(col.code, visible)
          const cover = inCollection[0]
          return (
            <button key={col.code} className="collection-card" onClick={() => setSelectedCode(col.code)}>
              <div className="collection-cover">
                {cover && <img src={photoSrc(cover)} alt={cover.title} />}
                <div className="collection-cover-shade" />
                <span className="collection-code">{col.code}</span>
                <span className="collection-count">
                  {inCollection.length} {inCollection.length === 1 ? 'photo' : 'photos'}
                </span>
              </div>
              <div className="collection-body">
                <h3 className="collection-name">{col.name}</h3>
                <p className="collection-description">{col.description}</p>
                <div className="collection-link">
                  Browse collection <span className="collection-arrow">→</span>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {requestingFeatured && featured && onRequest && (
        <RequestForm photo={featured} onSubmit={onRequest} onClose={() => setRequestingFeatured(false)} />
      )}

      {/* Featured photo: the newest one in any collection */}
      {featured && featuredCollection && (
        <div className="featured-wrap">
          <div className="featured">
            <img src={photoSrc(featured)} alt={featured.title} />
            <div className="featured-overlay">
              <div>
                <p className="featured-label">Latest addition · {featuredCollection.name}</p>
                <h2 className="featured-title">{featured.title}</h2>
                <p className="featured-text">
                  Taken {featured.date}. Available for press and educational use on request.
                </p>
                {!staff && onRequest && (
                  <button className="featured-btn" onClick={() => setRequestingFeatured(true)}>
                    ✉ Request this photo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
