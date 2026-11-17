import { useState } from 'react'

function UserBrowser({ users, selectedId, onSelect, title = 'Accounts', emptyMessage = 'No users were returned.' }) {
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')

  const roles = [...new Set(users.map((user) => user.role).filter(Boolean))].sort()
  const statuses = [...new Set(users.map((user) => user.accountStatus).filter(Boolean))].sort()
  const filteredUsers = users.filter((user) =>
    (role === 'all' || user.role === role) &&
    (status === 'all' || user.accountStatus === status),
  )

  return (
    <section aria-labelledby="users-heading">
      <h4 id="users-heading">{title}</h4>
      {users.length > 0 && (
        <p>
          <label htmlFor="user-role">Role</label>{' '}
          <select
            id="user-role"
            value={role}
            onChange={(event) => {
              setRole(event.target.value)
              onSelect(null)
            }}
          >
            <option value="all">All roles</option>
            {roles.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>{' '}
          <label htmlFor="user-status">Account status</label>{' '}
          <select
            id="user-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              onSelect(null)
            }}
          >
            <option value="all">All statuses</option>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </p>
      )}
      {users.length === 0 ? (
        <p role="status">{emptyMessage}</p>
      ) : filteredUsers.length === 0 ? (
        <p role="status">No accounts match these filters.</p>
      ) : (
        <ul>
          {filteredUsers.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                aria-pressed={selectedId === user.id}
                onClick={() => onSelect(user.id)}
              >
                {user.name || 'Name unavailable'}
              </button>{' '}
              ({user.email || 'email unavailable'}, {user.role || 'role unavailable'}, {' '}
              {user.accountStatus || 'status unavailable'})
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default UserBrowser
