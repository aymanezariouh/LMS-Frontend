import { useState } from 'react'

function UserBrowser({ users }) {
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')
  const [selectedId, setSelectedId] = useState(null)

  // Filtering is calculated from props and current state on each render.
  const filteredUsers = users.filter((user) =>
    (role === 'all' || user.role === role) &&
    (status === 'all' || user.status === status),
  )
  const selectedUser = filteredUsers.find((user) => user.id === selectedId)

  return (
    <section aria-labelledby="users-heading">
      <h3 id="users-heading">Users</h3>
      <p>
        <label htmlFor="user-role">Role</label>{' '}
        <select id="user-role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="all">All roles</option>
          <option value="admin">Admin</option>
          <option value="learner">Learner</option>
        </select>{' '}
        <label htmlFor="user-status">Status</label>{' '}
        <select id="user-status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </p>
      {filteredUsers.length === 0 ? (
        <p>No users match these filters.</p>
      ) : (
        <ul>
          {filteredUsers.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                aria-pressed={selectedId === user.id}
                onClick={() => setSelectedId(user.id)}
              >
                {user.name}
              </button>{' '}
              ({user.role}, {user.status})
            </li>
          ))}
        </ul>
      )}
      {selectedUser && (
        <section aria-labelledby="user-details-heading">
          <h4 id="user-details-heading">User details</h4>
          <dl>
            <dt>Name</dt><dd>{selectedUser.name}</dd>
            <dt>Email</dt><dd>{selectedUser.email}</dd>
            <dt>Role</dt><dd>{selectedUser.role}</dd>
            <dt>Status</dt><dd>{selectedUser.status}</dd>
          </dl>
        </section>
      )}
    </section>
  )
}

export default UserBrowser
