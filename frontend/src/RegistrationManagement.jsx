import { useEffect, useState } from 'react'
import { apiRequest } from './api'

function RegistrationsManagement() {
  const [registrations, setRegistrations] = useState([])
  const [users, setUsers] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [registrationData, userData, eventData] =
        await Promise.all([
          apiRequest('/registrations'),
          apiRequest('/users'),
          apiRequest('/events')
        ])

      setRegistrations(Array.isArray(registrationData) ? registrationData : [])
      setUsers(Array.isArray(userData) ? userData : [])
      setEvents(Array.isArray(eventData) ? eventData : [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const getUser = (userId) =>
    users.find(user => user.id === userId)

  const getEvent = (eventId) =>
    events.find(event => event.id === eventId)

  const activeCount = registrations.filter(
    r => r.status === 'REGISTERED'
  ).length

  const cancelledCount = registrations.filter(
    r => r.status === 'CANCELLED'
  ).length

  const filteredRegistrations = registrations.filter(registration => {
    const user = getUser(registration.userId)
    const event = getEvent(registration.eventId)

    const searchText = search.toLowerCase()

    const matchesSearch =
      user?.name?.toLowerCase().includes(searchText) ||
      user?.email?.toLowerCase().includes(searchText) ||
      event?.title?.toLowerCase().includes(searchText) ||
      String(registration.id).includes(searchText)

    const matchesStatus =
      statusFilter === 'ALL' ||
      registration.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  return (
    <div className="container-fluid py-4">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Registrations Management</h3>
          <p className="text-muted mb-0">
            View and manage all event registrations.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={loadData}
          disabled={loading}
        >
          {loading ? 'Loading...' : '↻ Refresh'}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          Unable to load registrations: {error}
        </div>
      )}

      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3">
            <p className="text-muted mb-1">Total Registrations</p>
            <h2 className="fw-bold text-dark">{registrations.length}</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3">
            <p className="text-muted mb-1">Active Registrations</p>
            <h2 className="fw-bold text-success">{activeCount}</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3">
            <p className="text-muted mb-1">Cancelled Registrations</p>
            <h2 className="fw-bold text-danger">{cancelledCount}</h2>
          </div>
        </div>

      </div>

      <div className="card border-0 shadow-sm p-3">

        <div className="row g-3 mb-3">

          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Search participant, event or registration ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Registrations</option>
              <option value="REGISTERED">Registered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
            <p className="mt-2">Loading registrations...</p>
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="text-center text-muted py-5">
            No registrations found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">

              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Participant</th>
                  <th>Event</th>
                  <th>Registration Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredRegistrations.map(registration => {
                  const user = getUser(registration.userId)
                  const event = getEvent(registration.eventId)

                  return (
                    <tr key={registration.id}>
                      <td>#{registration.id}</td>

                      <td>
                        <div className="fw-semibold">
                          {user?.name || `User #${registration.userId}`}
                        </div>
                        <small className="text-muted">
                          {user?.email || 'Email unavailable'}
                        </small>
                      </td>

                      <td>
                        {event?.title || `Event #${registration.eventId}`}
                      </td>

                      <td>{formatDate(registration.registrationDate)}</td>

                      <td>
                        <span className={`badge ${
                          registration.status === 'REGISTERED'
                            ? 'bg-success'
                            : 'bg-danger'
                        }`}>
                          {registration.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>

            </table>
          </div>
        )}

      </div>
    </div>
  )
}

export default RegistrationsManagement