import { useEffect, useState } from 'react'
import { apiRequest, makeApiError } from '../services/api.js'

const emptyForm = { name: '', email: '', password: '', role: 'learner', accountStatus: 'active' }

function UserManagement({ session, onUnauthorized }) {
  const [result, setResult] = useState({ status: 'loading', users: [], error: '' })
  const [refresh, setRefresh] = useState(0)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')
  const [roleDrafts, setRoleDrafts] = useState({})
  const signal = session.controller.signal

  useEffect(() => {
    let active = true
    async function load() {
      setResult({ status: 'loading', users: [], error: '' })
      try {
        const response = await apiRequest('/admin/users', { token: session.token, signal, onUnauthorized })
        const users = response?.data?.users
        if (!Array.isArray(users)) throw makeApiError('The server returned invalid users.', 0)
        if (active && !signal.aborted) setResult({ status: 'success', users, error: '' })
      } catch (error) {
        if (active && !signal.aborted) setResult({ status: 'error', users: [],
          error: error.isApiError ? error.message : 'Unable to load users.' })
      }
    }
    load()
    return () => { active = false }
  }, [session, signal, onUnauthorized, refresh])

  async function createUser(event) {
    event.preventDefault()
    if (busyId) return
    setBusyId('create')
    setActionError('')
    try {
      const response = await apiRequest('/admin/users', {
        method: 'POST', token: session.token, signal, onUnauthorized,
        body: { ...form, name: form.name.trim(), email: form.email.trim() },
      })
      if (!response?.data?.user) throw makeApiError('The server did not confirm the new user.', 0)
      if (signal.aborted) return
      setForm(null)
      setMessage('User created.')
      setRefresh((value) => value + 1)
    } catch (error) {
      if (!signal.aborted) setActionError(error.isApiError ? error.message : 'Unable to create user.')
    } finally {
      if (!signal.aborted) setBusyId(null)
    }
  }

  async function updateUser(user, changes) {
    const id = user._id || user.id
    if (!id || busyId) return
    setBusyId(id)
    setActionError('')
    setMessage('')
    try {
      const response = await apiRequest('/admin/users/' + encodeURIComponent(id), {
        method: 'PATCH', token: session.token, signal, onUnauthorized, body: changes,
      })
      const updatedUser = response?.data?.user
      if (!updatedUser) throw makeApiError('The server did not confirm the user change.', 0)
      if (signal.aborted) return
      setResult((previous) => ({ ...previous, users: previous.users.map((item) =>
        (item._id || item.id) === id ? { ...item, ...updatedUser } : item) }))
      setRoleDrafts((previous) => { const next = { ...previous }; delete next[id]; return next })
      setMessage('User updated.')
    } catch (error) {
      if (!signal.aborted) setActionError(error.isApiError ? error.message : 'Unable to update user.')
    } finally {
      if (!signal.aborted) setBusyId(null)
    }
  }

  const filtered = result.users.filter((user) =>
    [user.name, user.email, user.role, user.accountStatus].join(' ').toLowerCase().includes(search.toLowerCase()))

  return <section aria-labelledby="user-management-heading">
    <h3 id="user-management-heading">Manage users</h3>
    {result.status === 'loading' && <p role="status">Loading users…</p>}
    {result.status === 'error' && <p role="alert">{result.error}</p>}
    <button type="button" disabled={result.status === 'loading'} onClick={() => setRefresh((value) => value + 1)}>
      {result.status === 'error' ? 'Retry' : 'Refresh users'}
    </button>{' '}
    <button type="button" disabled={busyId !== null} onClick={() => { setForm({ ...emptyForm }); setActionError(''); setMessage('') }}>
      Add user
    </button>
    {form && <form onSubmit={createUser} aria-label="Create user">
      <h4>Create user</h4>
      <p><label htmlFor="new-user-name">Full name</label>{' '}
        <input id="new-user-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></p>
      <p><label htmlFor="new-user-email">Email</label>{' '}
        <input id="new-user-email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></p>
      <p><label htmlFor="new-user-password">Temporary password</label>{' '}
        <input id="new-user-password" type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></p>
      <p><label htmlFor="new-user-role">Role</label>{' '}
        <select id="new-user-role" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
          <option value="learner">Learner</option><option value="trainer">Trainer</option><option value="admin">Admin</option>
        </select></p>
      <p><label htmlFor="new-user-status">Account status</label>{' '}
        <select id="new-user-status" value={form.accountStatus} onChange={(event) => setForm({ ...form, accountStatus: event.target.value })}>
          <option value="active">Active</option><option value="suspended">Suspended</option>
        </select></p>
      <button type="submit" disabled={busyId !== null}>{busyId === 'create' ? 'Creating…' : 'Create user'}</button>{' '}
      <button type="button" disabled={busyId !== null} onClick={() => setForm(null)}>Cancel</button>
    </form>}
    {actionError && <p role="alert">{actionError}</p>}
    {message && <p role="status">{message}</p>}
    {result.status === 'success' && <>
      <p><label htmlFor="user-search">Search users</label>{' '}
        <input id="user-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></p>
      {filtered.length === 0 ? <p>No users found.</p> : <ul>{filtered.map((user) => {
        const id = user._id || user.id
        const role = roleDrafts[id] ?? user.role ?? 'learner'
        return <li key={id}>
          <strong>{user.name || 'Unnamed user'}</strong> ({user.email || 'No email'}) — {user.accountStatus || 'Unknown status'}
          <p><label htmlFor={'role-' + id}>Role</label>{' '}
            <select id={'role-' + id} value={role} disabled={busyId !== null}
              onChange={(event) => setRoleDrafts((previous) => ({ ...previous, [id]: event.target.value }))}>
              <option value="learner">Learner</option><option value="trainer">Trainer</option><option value="admin">Admin</option>
            </select>{' '}
            <button type="button" disabled={busyId !== null || role === user.role}
              onClick={() => updateUser(user, { role })}>Save role</button>{' '}
            <button type="button" disabled={busyId !== null}
              onClick={() => updateUser(user, { accountStatus: user.accountStatus === 'active' ? 'suspended' : 'active' })}>
              {user.accountStatus === 'active' ? 'Suspend' : 'Activate'}
            </button>
          </p>
        </li>
      })}</ul>}
    </>}
  </section>
}

export default UserManagement
