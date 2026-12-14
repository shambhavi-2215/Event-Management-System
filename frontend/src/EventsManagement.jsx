import { useEffect, useState } from 'react'
import { apiRequest } from './api'

function EventsManagement() {
  const emptyForm = {
    title: '',
    description: '',
    venue: '',
    eventDate: '',
    eventTime: '',
    capacity: '',
    status: 'DRAFT',
  }

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const isOrganiser = user?.role === 'ORGANISER'
  const eventsEndpoint = isOrganiser ? '/events/my-events' : '/events'

  const [events, setEvents] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadEvents = async () => {
    try {
      setError('')
      const data = await apiRequest(eventsEndpoint)
      setEvents(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    const eventData = {
      ...form,
      capacity: Number(form.capacity),
      eventTime: form.eventTime ? `${form.eventTime}:00` : '',
    }

    try {
      if (editingId) {
        await apiRequest(`/events/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(eventData),
        })
        setMessage('Event updated successfully!')
      } else {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify(eventData),
        })
        setMessage('Event created successfully!')
      }

      setForm(emptyForm)
      setEditingId(null)
      await loadEvents()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (event) => {
    setEditingId(event.id)
    setForm({
      title: event.title || '',
      description: event.description || '',
      venue: event.venue || '',
      eventDate: event.eventDate || '',
      eventTime: event.eventTime ? event.eventTime.slice(0, 5) : '',
      capacity: event.capacity ?? '',
      status: event.status || 'DRAFT',
    })
    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return

    setMessage('')
    setError('')

    try {
      await apiRequest(`/events/${id}`, { method: 'DELETE' })
      setMessage('Event deleted successfully!')
      await loadEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">
            {isOrganiser ? 'My Events' : 'Events Management'}
          </h2>
          <p className="text-muted">
            Create, update and manage events.
          </p>
        </div>
        <button
  className="btn btn-primary"
  onClick={loadEvents}
  disabled={loading}
>
  {loading ? (
    <>
      <span className="spinner-border spinner-border-sm me-2"></span>
      Loading...
    </>
  ) : (
    '↻ Refresh Events'
  )}
</button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm border-0 p-4 mb-4">
        <h5 className="fw-bold mb-3">
          {editingId ? 'Update Event' : 'Create New Event'}
        </h5>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Event Title</label>
              <input className="form-control" name="title"
                value={form.title} onChange={handleChange} required />
            </div>

            <div className="col-md-6">
              <label className="form-label">Venue</label>
              <input className="form-control" name="venue"
                value={form.venue} onChange={handleChange} required />
            </div>

            <div className="col-12">
              <label className="form-label">Description</label>
              <textarea className="form-control" name="description"
                rows="3" value={form.description}
                onChange={handleChange} required />
            </div>

            <div className="col-md-4">
              <label className="form-label">Event Date</label>
              <input type="date" className="form-control"
                name="eventDate" value={form.eventDate}
                onChange={handleChange} required />
            </div>

            <div className="col-md-4">
              <label className="form-label">Event Time</label>
              <input type="time" className="form-control"
                name="eventTime" value={form.eventTime}
                onChange={handleChange} required />
            </div>

            <div className="col-md-4">
              <label className="form-label">Capacity</label>
              <input type="number" min="1" className="form-control"
                name="capacity" value={form.capacity}
                onChange={handleChange} required />
            </div>

            <div className="col-md-4">
              <label className="form-label">Event Status</label>
              <select className="form-select" name="status"
                value={form.status} onChange={handleChange}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>

          <div className="mt-4 d-flex gap-2">
            <button className="btn btn-primary" disabled={loading}>
              {loading ? 'Please wait...' :
                editingId ? 'Update Event' : 'Create Event'}
            </button>

            {editingId && (
              <button type="button" className="btn btn-secondary"
                onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card shadow-sm border-0 p-4">
        <h5 className="fw-bold mb-3">
          {isOrganiser ? 'My Events' : 'All Events'} ({events.length})
        </h5>

        {events.length === 0 ? (
          <p className="text-muted">No events found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Venue</th>
                  <th>Date</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td>{event.title}</td>
                    <td>{event.venue}</td>
                    <td>{event.eventDate}</td>
                    <td>{event.capacity}</td>
                    <td>
                      <span className="badge bg-info text-dark">
                        {event.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleEdit(event)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(event.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default EventsManagement