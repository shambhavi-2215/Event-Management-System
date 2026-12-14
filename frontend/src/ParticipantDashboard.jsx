import { useEffect, useState } from 'react'
import { apiRequest } from './api'

function ParticipantDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [activeSection, setActiveSection] = useState('Events')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [registeringId, setRegisteringId] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)

  const loadEvents = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiRequest('/events')
      setEvents(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadRegistrations = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiRequest(`/registrations/user/${user.id}`)
      setRegistrations(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [])

  const handleRegister = async (eventId) => {
    try {
      setRegisteringId(eventId)
      setMessage('')
      setError('')

      await apiRequest(`/registrations?eventId=${eventId}`, {
        method: 'POST',
      })

      setMessage('Successfully registered for the event!')
      await loadRegistrations()
    } catch (err) {
      setError(err.message)
    } finally {
      setRegisteringId(null)
    }
  }

  const handleCancel = async (registrationId) => {
    if (!window.confirm('Are you sure you want to cancel this registration?')) {
      return
    }

    try {
      setCancellingId(registrationId)
      setMessage('')
      setError('')

      await apiRequest(`/registrations/${registrationId}/cancel`, {
        method: 'PUT',
      })

      setMessage('Registration cancelled successfully!')
      await loadRegistrations()
    } catch (err) {
      setError(err.message)
    } finally {
      setCancellingId(null)
    }
  }

  const publishedEvents = events.filter(
    event => event.status === 'PUBLISHED'
  )

  const getEvent = (eventId) =>
    events.find(event => event.id === eventId)

  return (
    <div className="container-fluid py-4">
      <div className="mb-4">
        <h2 className="fw-bold">Participant Dashboard</h2>
        <p className="text-secondary">
          Welcome, {user?.name || 'Participant'}!
        </p>
      </div>

      <div className="d-flex gap-2 mb-4">
        <button
          className={`btn ${activeSection === 'Events' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => {
            setActiveSection('Events')
            setMessage('')
            setError('')
            loadEvents()
          }}
        >
          Explore Events
        </button>

        <button
          className={`btn ${activeSection === 'Registrations' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => {
            setActiveSection('Registrations')
            setMessage('')
            setError('')
            loadRegistrations()
          }}
        >
          My Registrations
        </button>
      </div>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Loading...</p>
        </div>
      ) : activeSection === 'Events' ? (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="fw-bold">Published Events</h4>

            <button
              className="btn btn-primary"
              onClick={loadEvents}
              disabled={loading}
            >
              ↻ Refresh Events
            </button>
          </div>

          {publishedEvents.length === 0 ? (
            <div className="alert alert-info">
              No published events available.
            </div>
          ) : (
            <div className="row g-4">
              {publishedEvents.map(event => (
                <div className="col-md-6 col-xl-4" key={event.id}>
                  <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-body p-4">
                      <span className="badge bg-success mb-3">
                        PUBLISHED
                      </span>

                      <h5 className="fw-bold">{event.title}</h5>
                      <p className="text-secondary">{event.description}</p>
                      <p><strong>Venue:</strong> {event.venue}</p>
                      <p><strong>Date:</strong> {event.eventDate}</p>
                      <p><strong>Time:</strong> {event.eventTime}</p>
                      <p><strong>Capacity:</strong> {event.capacity}</p>

                      <button
                        className="btn btn-primary w-100 mt-3"
                        onClick={() => handleRegister(event.id)}
                        disabled={registeringId === event.id}
                      >
                        {registeringId === event.id ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Registering...
                          </>
                        ) : (
                          'Register Now'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="fw-bold">My Registrations</h4>

            <button
              className="btn btn-primary"
              onClick={loadRegistrations}
              disabled={loading}
            >
              ↻ Refresh
            </button>
          </div>

          {registrations.length === 0 ? (
            <div className="alert alert-info">
              You have no registrations yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Registration Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {registrations.map(registration => {
                    const event = getEvent(registration.eventId)

                    return (
                      <tr key={registration.id}>
                        <td>
                          {event?.title || `Event #${registration.eventId}`}
                        </td>

                        <td>
                          {registration.registrationDate
                            ? new Date(registration.registrationDate).toLocaleString()
                            : 'N/A'}
                        </td>

                        <td>
                          <span className={`badge ${
                            registration.status === 'REGISTERED'
                              ? 'bg-success'
                              : 'bg-secondary'
                          }`}>
                            {registration.status}
                          </span>
                        </td>

                        <td>
                          {registration.status === 'REGISTERED' ? (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleCancel(registration.id)}
                              disabled={cancellingId === registration.id}
                            >
                              {cancellingId === registration.id
                                ? 'Cancelling...'
                                : 'Cancel'}
                            </button>
                          ) : (
                            <span className="text-secondary">Cancelled</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default ParticipantDashboard