import { useRef, useState } from 'react'
import './styles/upload.css'
import TagChip from './components/TagChip'
import { photoSrc, type Photo } from './data/mock_data'
import { tagsFromFileName } from './data/suggest_tags'
import { scoreTags } from './data/tag_confidence'
import type { Navigate } from './navigation'

// Formats browsers can display; anything else is skipped with a note.
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
// TODO: use the signed-in staff member once there's a login.
const UPLOADER = 'Staff upload'

type Props = {
  photos: Photo[]
  onUpload: (photos: Omit<Photo, 'id'>[]) => void
  onNavigate: Navigate
}

// Bulk Upload: pick or drop image files. Each one is tagged from its file name, then
// published straight away if its tags score high enough, otherwise sent to the Review Queue.
// Frontend only: images live in the browser (blob: URLs) until a backend exists.
export default function Upload({ photos, onUpload, onNavigate }: Props) {
  const [dragging, setDragging] = useState(false)
  const [skipped, setSkipped] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  // Photos uploaded in this browser session, newest first.
  const uploaded = photos.filter(p => p.src).reverse()
  const published = uploaded.filter(p => p.confirmed).length

  const addFiles = (fileList: FileList | null) => {
    const files = [...(fileList ?? [])]
    const images = files.filter(f => ACCEPTED_TYPES.includes(f.type))
    setSkipped(files.filter(f => !images.includes(f)).map(f => f.name))
    if (images.length === 0) return

    onUpload(
      images.map(file => ({
        title: file.name.replace(/\.[a-z0-9]+$/i, '').replaceAll('_', ' '),
        uploader: UPLOADER,
        date: new Date(file.lastModified).toISOString().slice(0, 10),
        tags: tagsFromFileName(file.name, photos),
        unsplash: file.name,
        src: URL.createObjectURL(file),
        confirmed: false,
      })),
    )
  }

  return (
    <div className="upload">
      <div className="upload-inner">
        <div className="upload-heading">
          <h1 className="upload-title">Bulk Photo Ingest</h1>
          <p className="upload-subtitle">
            Upload multiple photos at once. Tags are added from each file name — photos whose tags match
            their name are published automatically, the rest go to the Review Queue.
          </p>
        </div>

        {/* Drop zone */}
        <div
          onClick={e => {
            // The input's own click bubbles up here; don't open the picker twice.
            if (e.target !== inputRef.current) inputRef.current?.click()
          }}
          onDragOver={e => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => {
            e.preventDefault()
            setDragging(false)
            addFiles(e.dataTransfer.files)
          }}
          className={dragging ? 'dropzone dragging' : 'dropzone'}
        >
          <div className="dropzone-icon">⬆</div>
          <p className="dropzone-title">Drag & drop photos here</p>
          <p className="dropzone-text">or click to browse — JPG, PNG, WebP or GIF</p>
          <button type="button" className="btn-primary">Choose Files</button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED_TYPES.join(',')}
            hidden
            onChange={e => {
              addFiles(e.currentTarget.files)
              e.currentTarget.value = '' // so the same file can be chosen again
            }}
          />
        </div>

        {skipped.length > 0 && (
          <p className="upload-skipped">Skipped (not a supported image): {skipped.join(', ')}</p>
        )}

        {/* Summary */}
        {uploaded.length > 0 && (
          <div className="upload-progress">
            <div className="upload-progress-body">
              <div className="upload-progress-row">
                <span className="upload-progress-label">{uploaded.length} uploaded</span>
                <span className="upload-progress-count">
                  {published} published automatically · {uploaded.length - published} in Review Queue
                </span>
              </div>
            </div>
            {uploaded.length > published && (
              <button className="upload-cancel" onClick={() => onNavigate('review-queue')}>
                Open Review Queue →
              </button>
            )}
          </div>
        )}

        {/* Uploaded photos */}
        <div className="upload-grid">
          {uploaded.map(p => {
            const { score } = scoreTags(p)
            return (
              <div key={p.id} className="upload-card">
                <div className="upload-card-image">
                  <img src={photoSrc(p)} alt={p.title} />
                </div>
                <div className="upload-card-body">
                  <p className="upload-card-name">{p.unsplash}</p>
                  <p className={p.confirmed ? 'upload-card-result published' : 'upload-card-result'}>
                    {p.confirmed ? 'Published' : 'Needs review'} · {Math.round(score * 100)}% confidence
                  </p>
                  <div className="upload-card-tags">
                    {p.tags.map(t => (
                      <TagChip key={t} label={t} variant="ai" />
                    ))}
                    {p.tags.length === 0 && <span className="upload-card-pending">No tags found in file name</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
