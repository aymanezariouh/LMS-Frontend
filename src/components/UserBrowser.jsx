import { useState } from 'react'

function UserBrowser(props) {
  const users = props.users
  const selectedId = props.selectedId
  const onSelect = props.onSelect
  let title = props.title
  let emptyMessage = props.emptyMessage
  if (!title) title = 'Accounts'
  if (!emptyMessage) emptyMessage = 'No users were returned.'
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')

  const roles = []
  const statuses = []
  const filteredUsers = []
  for (const user of users) {
    if (user.role && !roles.includes(user.role)) roles.push(user.role)
    if (user.accountStatus && !statuses.includes(user.accountStatus)) {
      statuses.push(user.accountStatus)
    }
    const matchesRole = role === 'all' || user.role === role
    const matchesStatus = status === 'all' || user.accountStatus === status
    if (matchesRole && matchesStatus) filteredUsers.push(user)
  }
  roles.sort()
  statuses.sort()

  function changeRole(event) {
    setRole(event.target.value)
    onSelect(null)
  }

  function changeStatus(event) {
    setStatus(event.target.value)
    onSelect(null)
  }

  function selectUser(event) { onSelect(event.currentTarget.value) }

  const roleOptions = []
  for (const item of roles) roleOptions.push(<option key={item} value={item}>{item}</option>)
  const statusOptions = []
  for (const item of statuses) statusOptions.push(<option key={item} value={item}>{item}</option>)
  const userItems = []
  for (const user of filteredUsers) {
    userItems.push(
      <li key={user.id}>
        <button type="button" value={user.id} aria-pressed={selectedId === user.id}
          onClick={selectUser}>{user.name || 'Name unavailable'}</button>{' '}
        ({user.email || 'email unavailable'}, {user.role || 'role unavailable'}, {' '}
        {user.accountStatus || 'status unavailable'})
      </li>,
    )
  }
  let userList = <ul>{userItems}</ul>
  if (users.length === 0) {
    userList = <p role="status">{emptyMessage}</p>
  } else if (filteredUsers.length === 0) {
    userList = <p role="status">No accounts match these filters.</p>
  }

  return (
    <section aria-labelledby="users-heading">
      <h4 id="users-heading">{title}</h4>
      {users.length > 0 && (
        <p>
          <label htmlFor="user-role">Role</label>{' '}
          <select
            id="user-role"
            value={role}
            onChange={changeRole}
          >
            <option value="all">All roles</option>
            {roleOptions}
          </select>{' '}
          <label htmlFor="user-status">Account status</label>{' '}
          <select
            id="user-status"
            value={status}
            onChange={changeStatus}
          >
            <option value="all">All statuses</option>
            {statusOptions}
          </select>
        </p>
      )}
      {userList}
    </section>
  )
}

export default UserBrowser
