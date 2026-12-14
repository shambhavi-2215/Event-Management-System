import { useEffect, useState } from 'react'
import { apiRequest } from './api'

function ReportsManagement() {
  const [stats, setStats] = useState(null)
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReports = async () => {
    try {
      setLoading(true)
      setError('')

      const [dashboardData, eventData, registrationData] =
        await Promise.all([
          apiRequest('/dashboard/admin'),
          apiRequest('/events'),
          apiRequest('/registrations')
        ])

      setStats(dashboardData)
      setEvents(eventData)
      setRegistrations(registrationData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  if (loading) {
    return <div className="text-center py-5">
      <div className="spinner-border text-primary" />
      <p className="mt-2">Loading reports...</p>
    </div>
  }

  if (error) {
    return <div className="alert alert-danger">
      Unable to load reports: {error}
      <button className="btn btn-sm btn-outline-danger ms-3"
        onClick={loadReports}>Retry</button>
    </div>
  }

  const active = stats?.activeRegistrations || 0
  const cancelled = stats?.cancelledRegistrations || 0
  const total = stats?.totalRegistrations || 0

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Reports & Analytics</h2>
          <p className="text-secondary">Platform performance overview</p>
        </div>
        <button className="btn btn-primary" onClick={loadReports}>
          ↻ Refresh Reports
        </button>
      </div>

      <div className="row g-4 mb-4">
        {[
          { title: 'Total Users', value: stats?.totalUsers, color: 'primary' },
          { title: 'Total Events', value: stats?.totalEvents, color: 'info' },
          { title: 'Total Registrations', value: total, color: 'dark' },
          { title: 'Active Registrations', value: active, color: 'success' },
          { title: 'Cancelled Registrations', value: cancelled, color: 'danger' }
        ].map(item => (
          <div className="col-md-6 col-xl-4" key={item.title}>
            <div className="card border-0 shadow-sm p-3 h-100">
              <p className="text-secondary mb-2">{item.title}</p>
              <h2 className={`fw-bold text-${item.color}`}>
                {item.value ?? 0}
              </h2>
            </div>
          </div>
        ))}
      </div>

      <div className="card border-0 shadow-sm p-4 mb-4">
        <h5 className="fw-bold mb-3">Registration Status</h5>

        <div className="d-flex justify-content-between mb-2">
          <span>Active</span><strong>{active}</strong>
        </div>
        <div className="progress mb-3" style={{ height: 14 }}>
          <div className="progress-bar bg-success"
            style={{ width: `${total ? active / total * 100 : 0}%` }} />
        </div>

        <div className="d-flex justify-content-between mb-2">
          <span>Cancelled</span><strong>{cancelled}</strong>
        </div>
        <div className="progress" style={{ height: 14 }}>
          <div className="progress-bar bg-danger"
            style={{ width: `${total ? cancelled / total * 100 : 0}%` }} />
        </div>
      </div>

      <div className="card border-0 shadow-sm p-4">
        <h5 className="fw-bold mb-3">Event-wise Report</h5>

        {events.length === 0 ? (
          <p className="text-secondary">No events available.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Event</th>
                  <th>Venue</th>
                  <th>Capacity</th>
                  <th>Registrations</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map(event => {
                  const count = registrations.filter(
                    r => r.eventId === event.id && r.status === 'REGISTERED'
                  ).length

                  return (
                    <tr key={event.id}>
                      <td className="fw-semibold">{event.title}</td>
                      <td>{event.venue || '-'}</td>
                      <td>{event.capacity ?? '-'}</td>
                      <td>{count}</td>
                      <td>
                        <span className="badge bg-primary">
                          {event.status}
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

export default ReportsManagement