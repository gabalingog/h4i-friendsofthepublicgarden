import { useState } from 'react'
import './styles/app.css'
import Header from './components/Header'
import StaffSidebar from './components/StaffSidebar'
import PublicPortal from './public_portal'
import Collections from './collections'
import Upload from './upload'
import ReviewQueue from './review_queue'
import StaffBrowse from './staff_browse'
import Requests from './requests'
import { PHOTOS, PHOTO_REQUESTS, type NewPhotoRequest, type Photo, type RequestStatus } from './data/mock_data'
import { applyAutoPublish } from './data/tag_confidence'
import { isStaffView, type View } from './navigation'

// App shell: shared header, staff sidebar on staff pages, and simple state-based page switching.
export default function App() {
  const [view, setView] = useState<View>('browse')
  const staff = isStaffView(view)

  // Photos live in state so confirming one in the Review Queue updates every page.
  // Photos whose tags agree with their name are published straight away; the rest wait for review.
  const [photos, setPhotos] = useState(() => applyAutoPublish(PHOTOS))
  const confirmPhoto = (id: number, tags: string[]) =>
    setPhotos(prev => prev.map(p => (p.id === id ? { ...p, tags, confirmed: true } : p)))
  // New uploads get the next ids and go through the same auto-publish check.
  const addPhotos = (newPhotos: Omit<Photo, 'id'>[]) =>
    setPhotos(prev => {
      const nextId = Math.max(0, ...prev.map(p => p.id)) + 1
      return [...prev, ...applyAutoPublish(newPhotos.map((p, i) => ({ ...p, id: nextId + i })))]
    })
  const reviewCount = photos.filter(p => !p.confirmed).length

  // Photo requests: public "Request" submissions land here for staff to approve or decline.
  const [requests, setRequests] = useState(PHOTO_REQUESTS)
  const addRequest = (request: NewPhotoRequest) =>
    setRequests(prev => [
      ...prev,
      {
        ...request,
        id: Math.max(0, ...prev.map(r => r.id)) + 1,
        date: new Date().toISOString().slice(0, 10),
        status: 'pending',
      },
    ])
  const setRequestStatus = (id: number, status: RequestStatus) =>
    setRequests(prev => prev.map(r => (r.id === id ? { ...r, status } : r)))
  const requestCount = requests.filter(r => r.status === 'pending').length

  return (
    <div className="app">
      <Header staff={staff} currentView={view} onNavigate={setView} />

      <div className="app-body">
        {staff && <StaffSidebar active={view} onNavigate={setView} reviewCount={reviewCount} requestCount={requestCount} />}

        <main className="app-main">
          {/* Public portal */}
          {view === 'browse' && <PublicPortal allPhotos={photos} onRequest={addRequest} />}
          {view === 'collections' && <Collections photos={photos} staff={false} onRequest={addRequest} />}

          {/* Staff portal */}
          {view === 'staff-dashboard' && <StaffBrowse allPhotos={photos} onConfirm={confirmPhoto} onNavigate={setView} />}
          {view === 'upload' && <Upload photos={photos} onUpload={addPhotos} onNavigate={setView} />}
          {view === 'review-queue' && <ReviewQueue photos={photos} onConfirm={confirmPhoto} />}
          {view === 'staff-collections' && <Collections photos={photos} staff onConfirm={confirmPhoto} />}
          {view === 'staff-requests' && <Requests requests={requests} photos={photos} onSetStatus={setRequestStatus} />}
        </main>
      </div>
    </div>
  )
}