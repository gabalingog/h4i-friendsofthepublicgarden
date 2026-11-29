import { useState } from 'react'
import './styles/app.css'
import Header from './components/Header'
import StaffSidebar from './components/StaffSidebar'
import PublicPortal from './public_portal'
import Collections from './collections'
import Upload from './upload'
import ReviewQueue from './review_queue'
import StaffBrowse from './staff_browse'
import ComingSoon from './coming_soon'
import { PHOTOS } from './data/mock_data'
import { isStaffView, type View } from './navigation'

// App shell: shared header, staff sidebar on staff pages, and simple state-based page switching.
export default function App() {
  const [view, setView] = useState<View>('browse')
  const staff = isStaffView(view)

  // Photos live in state so confirming one in the Review Queue updates every page.
  const [photos, setPhotos] = useState(PHOTOS)
  const confirmPhoto = (id: number, tags: string[]) =>
    setPhotos(prev => prev.map(p => (p.id === id ? { ...p, tags, confirmed: true } : p)))
  const reviewCount = photos.filter(p => !p.confirmed).length

  return (
    <div className="app">
      <Header staff={staff} currentView={view} onNavigate={setView} />

      <div className="app-body">
        {staff && <StaffSidebar active={view} onNavigate={setView} reviewCount={reviewCount} />}

        <main className="app-main">
          {/* Public portal */}
          {view === 'browse' && <PublicPortal allPhotos={photos} onNavigate={setView} />}
          {view === 'collections' && <Collections onNavigate={setView} />}
          {view === 'submit' && <ComingSoon title="Submit Photos" />}
          {view === 'request' && <ComingSoon title="Request a Photo" />}

          {/* Staff portal */}
          {view === 'staff-dashboard' && <StaffBrowse allPhotos={photos} onNavigate={setView} />}
          {view === 'upload' && <Upload />}
          {view === 'review-queue' && <ReviewQueue photos={photos} onConfirm={confirmPhoto} />}
          {view === 'staff-collections' && <Collections onNavigate={setView} />}
          {view === 'staff-requests' && <ComingSoon title="Photo Requests" />}
        </main>
      </div>
    </div>
  )
}