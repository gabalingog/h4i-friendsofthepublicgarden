import { useState } from 'react'
import './styles/public_portal.css'
import PhotoDetail from './components/PhotoDetail'
import PhotoMasonry from './components/PhotoMasonry'
import { filterTags, normTag, type NewPhotoRequest, type Photo } from './data/mock_data'

// Public Browse: search + friendly filters over confirmed photos only.
export default function PublicPortal({
  allPhotos,
  onRequest,
}: {
  allPhotos: Photo[]
  onRequest: (request: NewPhotoRequest) => void
}) {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const query = search.trim().toLowerCase()
  const photos = allPhotos.filter(photo => {
    if (!photo.confirmed) return false

    const text = [photo.title, photo.uploader, photo.date, ...photo.tags]
      .join(' ')
      .replaceAll('-', ' ')
      .toLowerCase()
    const matchesSearch = !query || text.includes(query)
    const photoTags = photo.tags.map(normTag)
    const matchesFilter =
      !activeFilter || photoTags.includes(normTag(activeFilter))

    return matchesSearch && matchesFilter
  })

  // Clicking a photo opens the same view staff get, read-only, with a Request button.
  const selected = allPhotos.find(p => p.id === selectedId && p.confirmed)
  if (selected) {
    return (
      <PhotoDetail
        key={selected.id}
        photo={selected}
        allPhotos={allPhotos}
        mode="public"
        backLabel="Back to browse"
        onBack={() => setSelectedId(null)}
        onRequest={onRequest}
      />
    )
  }

  const clearFilters = () => {
    setActiveFilter(null)
    setSearch('')
  }

  return (
    <div className="portal">
      {/* Hero */}
      <section className="hero">
        <h1 className="hero-title">
          <img src="/photos/logo/logo%20with%20title.png" alt="Friends of the Public Garden" className="hero-logo" />
        </h1>
        {/* <p className="hero-text">
        As one of the oldest parks advocacy groups in the nation, we are essential partners with the City of Boston in the mission to renew, care, and advocate for the Boston Common, Public Garden, and Commonwealth Avenue Mall. 
        </p> */}
        <div className="search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search photos — try 'swan boats' or 'bandstand'…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
      </section>

      {/* Filters */}
      <div className="filters">
        <span className="filters-label">Filter:</span>
        {filterTags(allPhotos).map(tag => (
          <button
            key={tag}
            onClick={() => setActiveFilter(activeFilter === tag ? null : tag)}
            aria-pressed={activeFilter === tag}
            className={activeFilter === tag ? 'chip active' : 'chip'}
          >
            {tag}
          </button>
        ))}
        {(activeFilter || search) && (
          <button onClick={clearFilters} className="clear-btn">
            Clear filters
          </button>
        )}
      </div>

      <p className="results-count">
        <strong>{photos.length}</strong> {photos.length === 1 ? 'photo' : 'photos'} found
      </p>

      {/* Masonry-style grid */}
      <PhotoMasonry photos={photos} onOpen={setSelectedId} onRequest={onRequest} />

      {photos.length === 0 ? (
        <div className="empty-state">
          <p className="empty-text">No photos match those filters.</p>
          <button onClick={clearFilters} className="primary-btn">
            Show all photos
          </button>
        </div>
      ) : (
        <div className="load-more">
          <button className="load-more-btn">Load more photos</button>
        </div>
      )}
    </div>
  )
}
