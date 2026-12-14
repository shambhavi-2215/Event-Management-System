import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import EventsManagement from './EventsManagement'

function OrganiserDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState('Dashboard')

  const loadDashboard = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiRequest('/dashboard/organiser')
      setStats(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const menuItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'My Events', icon: '📅' }
  ]

  const cards = [
    { title: 'Total Events', value: stats?.totalEvents, icon: '📅', color: 'primary' },
    { title: 'Total Registrations', value: stats?.totalRegistrations, icon: '🎟️', color: 'info' },
    { title: 'Active Registrations', value: stats?.activeRegistrations, icon: '✅', color: 'success' },
    { title: 'Cancelled Registrations', value: stats?.cancelledRegistrations, icon: '❌', color: 'danger' }
  ]

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <span>✦</span> Eventify
        </div>

        <p className="sidebar-label">ORGANISER MENU</p>

        {menuItems.map(item => (
          <div
            key={item.name}
            className={`sidebar-link ${activeSection === item.name ? 'active' : ''}`}
            onClick={() => setActiveSection(item.name)}
            role="button"
          >
            <span>{item.icon}</span> {item.name}
          </div>
        ))}

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">O</div>
            <div>
              <strong>Event Organiser</strong>
              <small>Organiser</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        {activeSection === 'My Events' ? (
          <EventsManagement />
        ) : (
          <>
            <div className="admin-topbar">
              <div>
                <h2>Organiser Dashboard</h2>
                <p>Manage your events and track registrations.</p>
              </div>
              <button className="btn btn-primary"
                onClick={loadDashboard} disabled={loading}>
                ↻ {loading ? 'Loading...' : 'Refresh Data'}
              </button>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" />
                <p className="mt-2">Loading dashboard...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger">
                {error}
                <button className="btn btn-sm btn-outline-danger ms-3"
                  onClick={loadDashboard}>Retry</button>
              </div>
            ) : (
              <>
                <div className="admin-welcome">
                  <div>
                    <span>ORGANISER PANEL</span>
                    <h3>Make your events successful.</h3>
                    <p>Track your events and participant registrations.</p>
                  </div>
                  <div className="welcome-icon">🚀</div>
                </div>

                <h5 className="section-heading">Your Statistics</h5>

                <div className="row g-4">
                  {cards.map(card => (
                    <div className="col-sm-6 col-xl-4" key={card.title}>
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                          <p className="text-secondary mb-2">{card.title}</p>
                          <h2
  className="fw-bold"
  style={{
    color: '#0a0e16',
    opacity: 1,
    fontSize: '32px',
    visibility: 'visible',
    display: 'block'
  }}
>
  {card.value ?? 0}
</h2>
                          <small className="text-secondary">Live database data</small>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default OrganiserDashboard