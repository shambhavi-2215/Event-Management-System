import { useState, useEffect } from 'react'
import API_BASE_URL, { apiRequest } from './api'
import './App.css'
import AdminDashboard from './AdminDashboard'
import OrganiserDashboard from './OrganiserDashboard'
import ParticipantDashboard from './ParticipantDashboard'

function App() {
  const [page, setPage] = useState('home')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [homeEvents, setHomeEvents] = useState([])
  const [eventsLoading, setEventsLoading] = useState(true)
  const [eventsError, setEventsError] = useState('')

  const savedUser = JSON.parse(localStorage.getItem('user') || 'null')

  const loadHomeEvents = async () => {
    try {
      setEventsLoading(true)
      setEventsError('')

      const data = await apiRequest('/events')

      setHomeEvents(
        Array.isArray(data)
          ? data.filter(event => event.status === 'PUBLISHED')
          : []
      )
    } catch (error) {
      setEventsError(error.message)
    } finally {
      setEventsLoading(false)
    }
  }

  useEffect(() => {
    if (page === 'home') {
      loadHomeEvents()
    }
  }, [page])

  async function handleAuth(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const endpoint = page === 'signup' ? 'register' : 'login'

      const body = page === 'signup'
        ? { name, email, password }
        : { email, password }

      const response = await fetch(`${API_BASE_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Something went wrong')
      }

      if (page === 'login') {
        localStorage.setItem('token', data.token)

        localStorage.setItem('user', JSON.stringify({
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role
        }))

        setMessage('Login successful! Welcome to XYZ Events.')

        if (data.role === 'SUPER_ADMIN') {
          setPage('admin')
        } else if (data.role === 'ORGANISER') {
          setPage('organiser')
        } else {
          setPage('participant')
        }
      } else {
        setMessage('Account created successfully! Please login.')
        setPage('login')
        setPassword('')
      }
    } catch (error) {
      setMessage(error.message || 'Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  const openDashboard = () => {
    if (savedUser?.role === 'SUPER_ADMIN') {
      setPage('admin')
    } else if (savedUser?.role === 'ORGANISER') {
      setPage('organiser')
    } else if (savedUser?.role === 'PARTICIPANT') {
      setPage('participant')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setPage('home')
    setMessage('')
  }

  return (
    <>
      <nav className="navbar navbar-expand-lg bg-white shadow-sm px-4">
        <button
          className="navbar-brand fw-bold fs-3 text-primary border-0 bg-transparent"
          onClick={() => setPage('home')}
        >
          XYZ Events
        </button>

        <div className="ms-auto d-flex gap-3 align-items-center">
          <button
            className="btn btn-link text-dark"
            onClick={() => setPage('home')}
          >
            Home
          </button>

          {savedUser ? (
            <>
              <button
                className="btn btn-outline-primary"
                onClick={openDashboard}
              >
                Dashboard
              </button>

              <button
                className="btn btn-outline-danger"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-link text-dark"
                onClick={() => setPage('login')}
              >
                Login
              </button>

              <button
                className="btn btn-primary"
                onClick={() => setPage('signup')}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      {page === 'home' && (
        <>
          <section className="hero-section">
            <div className="container py-5">
              <div className="row align-items-center min-vh-75">
                <div className="col-lg-7">
                  <span className="badge bg-primary-subtle text-primary mb-3 p-2">
                    YOUR EVENTS, OUR PASSION
                  </span>

                  <h1 className="display-3 fw-bold">
                    Discover Events.
                    <span className="text-primary"> Create Memories.</span>
                  </h1>

                  <p className="lead text-secondary mt-4">
                    Explore exciting events, register online and manage your event journey with XYZ Events.
                  </p>

                  {savedUser ? (
                    <button
                      className="btn btn-primary btn-lg mt-3"
                      onClick={openDashboard}
                    >
                      Go to Dashboard
                    </button>
                  ) : (
                    <>
                      <button
                        className="btn btn-primary btn-lg mt-3 me-3"
                        onClick={() => setPage('signup')}
                      >
                        Get Started
                      </button>

                      <button
                        className="btn btn-outline-dark btn-lg mt-3"
                        onClick={() => setPage('login')}
                      >
                        Login
                      </button>
                    </>
                  )}
                </div>

                <div className="col-lg-5 text-center mt-5">
                  <div className="hero-art">
                    <div className="display-1">🎉</div>
                    <h2 className="fw-bold mt-3">
                      Make Every Event Special
                    </h2>
                    <p className="text-secondary">
                      Plan. Participate. Celebrate.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="container py-5">
            <div className="d-flex justify-content-between align-items-center mb-5">
              <div>
                <h2 className="fw-bold">Explore Our Events</h2>
                <p className="text-secondary">
                  Find experiences that inspire you.
                </p>
              </div>

              <button
                className="btn btn-primary"
                onClick={loadHomeEvents}
                disabled={eventsLoading}
              >
                {eventsLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Loading...
                  </>
                ) : (
                  '↻ Refresh Events'
                )}
              </button>
            </div>

            {eventsError && (
              <div className="alert alert-danger">
                {eventsError}
              </div>
            )}

            {eventsLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p className="mt-2">Loading events...</p>
              </div>
            ) : homeEvents.length === 0 ? (
              <div className="alert alert-info">
                No published events available right now.
              </div>
            ) : (
              <div className="row g-4">
                {homeEvents.map(event => (
                  <div className="col-md-4" key={event.id}>
                    <div className="card event-card h-100 shadow-sm">
                      <div className="event-icon">🎉</div>

                      <div className="card-body">
                        <span className="badge bg-success mb-2">
                          PUBLISHED
                        </span>

                        <h5 className="fw-bold">{event.title}</h5>

                        <p className="text-secondary">
                          {event.description}
                        </p>

                        <p className="mb-2">
                          <strong>Venue:</strong> {event.venue}
                        </p>

                        <p className="mb-2">
                          <strong>Date:</strong> {event.eventDate}
                        </p>

                        <p className="mb-0">
                          <strong>Time:</strong> {event.eventTime}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {(page === 'login' || page === 'signup') && (
        <section className="auth-section py-5">
          <div className="card auth-card shadow-lg mx-auto">
            <div className="card-body p-4 p-md-5">
              <h2 className="text-center fw-bold text-primary">
                {page === 'login' ? 'Welcome Back!' : 'Create Your Account'}
              </h2>

              <p className="text-center text-secondary mb-4">
                {page === 'login'
                  ? 'Login to continue'
                  : 'Join XYZ Events today'}
              </p>

              <form onSubmit={handleAuth}>
                {page === 'signup' && (
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input
                      className="form-control"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <button
                  className="btn btn-primary w-100 mt-3"
                  disabled={loading}
                >
                  {loading
                    ? 'Please wait...'
                    : page === 'login'
                      ? 'Login'
                      : 'Create Account'}
                </button>
              </form>

              {message && (
                <div className="alert alert-info mt-3" role="alert">
                  {message}
                </div>
              )}

              <p className="text-center mt-4 mb-0">
                {page === 'login'
                  ? "Don't have an account? "
                  : 'Already have an account? '}

                <button
                  className="btn btn-link p-0"
                  onClick={() => {
                    setPage(page === 'login' ? 'signup' : 'login')
                    setMessage('')
                  }}
                >
                  {page === 'login' ? 'Sign Up' : 'Login'}
                </button>
              </p>

              <button
                className="btn btn-outline-secondary w-100 mt-3"
                onClick={() => setPage('home')}
              >
                Back to Home
              </button>
            </div>
          </div>
        </section>
      )}

      {['admin', 'organiser', 'participant'].includes(page) && (
        <section className="container-fluid px-4 px-lg-5 py-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold">
                {page === 'admin' && 'Super Admin Dashboard'}
                {page === 'organiser' && 'Organiser Dashboard'}
                {page === 'participant' && 'Participant Dashboard'}
              </h2>

              <p className="text-secondary">
                Welcome, {savedUser?.name || 'User'}!
              </p>
            </div>

            <button
              className="btn btn-outline-danger"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          {page === 'admin' ? (
            <AdminDashboard />
          ) : page === 'organiser' ? (
            <OrganiserDashboard />
          ) : (
            <ParticipantDashboard />
          )}
        </section>
      )}

      <footer className="bg-dark text-white text-center py-4">
        <h5 className="fw-bold">XYZ Events</h5>
        <p className="mb-0">
          © 2026 XYZ Events Pvt Ltd. All rights reserved.
        </p>
      </footer>
    </>
  )
}

export default App