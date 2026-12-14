import { useEffect, useState } from 'react'
import { apiRequest } from './api'

function UsersManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')

  const loadUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await apiRequest('/users')
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase())

    const matchesRole =
      roleFilter === 'ALL' || user.role === roleFilter

    return matchesSearch && matchesRole
  })

  const getRoleColor = (role) => {
    if (role === 'SUPER_ADMIN') return 'danger'
    if (role === 'ORGANISER') return 'primary'
    return 'success'
  }

  return (
    <div className="container-fluid py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Users Management</h2>
          <p className="text-muted">
            View and manage registered platform users.
          </p>
        </div>

        <button
  className="btn btn-primary"
  onClick={loadUsers}
  disabled={loading}
>
  {loading ? (
    <>
      <span className="spinner-border spinner-border-sm me-2"></span>
      Loading...
    </>
  ) : (
    '↻ Refresh Users'
  )}
</button>
      </div>

      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <p className="text-muted mb-1">Total Users</p>
            <h3 className="fw-bold">{users.length}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <p className="text-muted mb-1">Organisers</p>
            <h3 className="fw-bold">
              {users.filter(user => user.role === 'ORGANISER').length}
            </h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <p className="text-muted mb-1">Participants</p>
            <h3 className="fw-bold">
              {users.filter(user => user.role === 'PARTICIPANT').length}
            </h3>
          </div>
        </div>

      </div>

      {error && (
        <div className="alert alert-danger">
          Unable to load users: {error}
        </div>
      )}

      <div className="card border-0 shadow-sm p-4">

        <h5 className="fw-bold mb-3">All Registered Users</h5>

        <div className="row g-3 mb-4">

          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ORGANISER">Organiser</option>
              <option value="PARTICIPANT">Participant</option>
            </select>
          </div>

        </div>

        {loading ? (

          <div className="text-center py-4">
            <div className="spinner-border text-primary" />
            <p className="mt-2">Loading users...</p>
          </div>

        ) : filteredUsers.length === 0 ? (

          <p className="text-muted text-center py-4">
            No users found.
          </p>

        ) : (

          <div className="table-responsive">

            <table className="table table-hover align-middle">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td className="fw-semibold">{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge bg-${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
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

export default UsersManagement