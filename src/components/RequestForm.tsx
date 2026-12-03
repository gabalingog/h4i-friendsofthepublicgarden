import { useState } from 'react'
import '../styles/requests.css'
import { REQUEST_USES, type NewPhotoRequest, type Photo, type RequestUse } from '../data/mock_data'

// Modal form a member of the public fills in to request a copy of a photo.
// Submitting adds the request to the staff Requests page.
export default function RequestForm({
  photo,
  onSubmit,
  onClose,
}: {
  photo: Photo
  onSubmit: (request: NewPhotoRequest) => void
  onClose: () => void
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')
  const [use, setUse] = useState<RequestUse>('Personal')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <div className="request-backdrop" onClick={onClose}>
      <div
        className="request-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-title"
        onClick={e => e.stopPropagation()}
      >
        <button className="request-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        {sent ? (
          <div className="request-sent">
            <h2 id="request-title" className="request-title">Request sent</h2>
            <p className="request-text">
              Thanks, {name.split(' ')[0]}. Our staff will review your request for “{photo.title}” and reply to{' '}
              {email}.
            </p>
            <button className="request-submit" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form
            onSubmit={e => {
              e.preventDefault()
              onSubmit({
                photoId: photo.id,
                name: name.trim(),
                email: email.trim(),
                organization: organization.trim(),
                use,
                message: message.trim(),
              })
              setSent(true)
            }}
          >
            <h2 id="request-title" className="request-title">Request this photo</h2>
            <p className="request-text">{photo.title}</p>

            <label className="request-field">
              <span>Name</span>
              <input required value={name} onChange={e => setName(e.target.value)} autoFocus />
            </label>
            <label className="request-field">
              <span>Email</span>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            <label className="request-field">
              <span>Organization (optional)</span>
              <input value={organization} onChange={e => setOrganization(e.target.value)} />
            </label>
            <label className="request-field">
              <span>Intended use</span>
              <select value={use} onChange={e => setUse(e.target.value as RequestUse)}>
                {REQUEST_USES.map(u => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
            <label className="request-field">
              <span>How will you use it?</span>
              <textarea required rows={3} value={message} onChange={e => setMessage(e.target.value)} />
            </label>

            <button type="submit" className="request-submit">
              Send request
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
