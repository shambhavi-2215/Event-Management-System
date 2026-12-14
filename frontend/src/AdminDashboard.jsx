import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import './AdminDashboard.css'
import EventsManagement from './EventsManagement'
import UsersManagement from './UsersManagement'
import RegistrationsManagement from './RegistrationManagement'
import ReportsManagement from './ReportsManagement'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState('Dashboard')

  const loadDashboard = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiRequest('/dashboard/admin')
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

  const cards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers,
      icon: '👥',
      color: 'primary'
    },
    {
      title: 'Total Events',
      value: stats?.totalEvents,
      icon: '📅',
      color: 'info'
    },
    {
      title: 'Total Registrations',
      value: stats?.totalRegistrations,
      icon: '🎟️',
      color: 'warning'
    },
    {
      title: 'Active Registrations',
      value: stats?.activeRegistrations,
      icon: '✅',
      color: 'success'
    },
    {
      title: 'Cancelled Registrations',
      value: stats?.cancelledRegistrations,
      icon: '❌',
      color: 'danger'
    }
  ]

  const menuItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'My Events', icon: '📅' },
    { name: 'Users', icon: '👥' },
    { name: 'Registrations', icon: '🎟️' },
    { name: 'Reports', icon: '📊' }
  ]

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">

        <div className="sidebar-brand">
          <span>✦</span> Eventify
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        {menuItems.map((item) => (
          <div
            key={item.name}
            className={`sidebar-link ${
              activeSection === item.name ? 'active' : ''
            }`}
            onClick={() => setActiveSection(item.name)}
            role="button"
          >
            <span>{item.icon}</span> {item.name}
          </div>
        ))}

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Super Admin</small>
            </div>
          </div>
        </div>

      </aside>

      <main className="admin-main">

        {activeSection === 'My Events' ? (

  <EventsManagement />

) : activeSection === 'Users' ? (
  <UsersManagement />
) : activeSection === 'Registrations' ? (
  <RegistrationsManagement />
) : activeSection === 'Reports' ? (
  <ReportsManagement />
) : activeSection === 'Dashboard' ? (

          <>

            <div className="admin-topbar">
              <div>
                <h2>Dashboard Overview</h2>
                <p>Welcome back! Here's what's happening today.</p>
              </div>

              <button
                className="btn btn-primary"
                onClick={loadDashboard}
                disabled={loading}
              >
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
                Unable to load dashboard: {error}
                <button
                  className="btn btn-sm btn-outline-danger ms-3"
                  onClick={loadDashboard}
                >
                  Retry
                </button>
              </div>

            ) : (

              <>

                <div className="admin-welcome">
                  <div>
                    <span>ADMINISTRATION PANEL</span>
                    <h3>Manage your events smarter.</h3>
                    <p>
                      Track users, events and registrations from one place.
                    </p>
                  </div>
                  <div className="welcome-icon">🚀</div>
                </div>

                <h5 className="section-heading">
                  Platform Statistics
                </h5>

                <div className="row g-4">

                  {cards.map((card) => (
                    <div
                      className="col-sm-6 col-xl-4"
                      key={card.title}
                    >
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">

                          <div className="d-flex justify-content-between align-items-start">

                            <div>
                              <p className="text-secondary mb-2">
                                {card.title}
                              </p>

                              <h2 className="fw-bold mb-2">
                                {card.value ?? 0}
                              </h2>

                              <small className="text-secondary">
                                Live database data
                              </small>
                            </div>

                            <div className={`bg-${card.color}-subtle rounded-4 p-3 fs-3`}>
                              {card.icon}
                            </div>

                          </div>

                        </div>
                      </div>
                    </div>
                  ))}

                </div>

                <div className="row g-4 mt-2">

                  <div className="col-lg-7">

                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body p-4">

                        <h5 className="fw-bold">
                          Registration Summary
                        </h5>

                        <p className="text-secondary">
                          Active vs cancelled registrations
                        </p>

                        <div className="mb-4">

                          <div className="d-flex justify-content-between mb-2">
                            <span>Active Registrations</span>
                            <strong>{stats.activeRegistrations}</strong>
                          </div>

                          <div className="progress" style={{ height: '12px' }}>
                            <div
                              className="progress-bar bg-success"
                              style={{
                                width: `${
                                  stats.totalRegistrations
                                    ? stats.activeRegistrations /
                                      stats.totalRegistrations * 100
                                    : 0
                                }%`
                              }}
                            />
                          </div>

                        </div>

                        <div>

                          <div className="d-flex justify-content-between mb-2">
                            <span>Cancelled Registrations</span>
                            <strong>{stats.cancelledRegistrations}</strong>
                          </div>

                          <div className="progress" style={{ height: '12px' }}>
                            <div
                              className="progress-bar bg-danger"
                              style={{
                                width: `${
                                  stats.totalRegistrations
                                    ? stats.cancelledRegistrations /
                                      stats.totalRegistrations * 100
                                    : 0
                                }%`
                              }}
                            />
                          </div>

                        </div>

                      </div>
                    </div>

                  </div>

                  <div className="col-lg-5">

                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body p-4">

                        <h5 className="fw-bold">
                          Platform Overview
                        </h5>

                        <div className="d-flex justify-content-between py-3 border-bottom">
                          <span>Users</span>
                          <strong>{stats.totalUsers}</strong>
                        </div>

                        <div className="d-flex justify-content-between py-3 border-bottom">
                          <span>Events</span>
                          <strong>{stats.totalEvents}</strong>
                        </div>

                        <div className="d-flex justify-content-between py-3">
                          <span>Registrations</span>
                          <strong>{stats.totalRegistrations}</strong>
                        </div>

                      </div>
                    </div>

                  </div>

                </div>

              </>

            )}

          </>

        ) : (

          <div className="container-fluid py-5">
            <h3>{activeSection}</h3>
            <p className="text-muted">
              This section will be available soon.
            </p>
          </div>

        )}

      </main>

    </div>
  )
}

export default AdminDashboard