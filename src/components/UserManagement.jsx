import { useState } from 'react'
import UserBrowser from './UserBrowser.jsx'
import UserDetails from './UserDetails.jsx'
import UserForm from './UserForm.jsx'

function UserManagement({ currentUser }) {
  const [selectedId, setSelectedId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  // /profiles/me provides only the signed-in account, not an admin user directory.
  const profileId = currentUser?._id || currentUser?.id
  const users = profileId ? [{ ...currentUser, id: profileId }] : []
  const selectedUser = users.find((user) => user.id === selectedId)

  return (
    <section aria-labelledby="user-management-heading">
      <h3 id="user-management-heading">Admin user management</h3>
      <p role="status">
        The published API has no admin user directory or learner management routes.
        Only your own profile is available from the server. No account changes can be sent.
      </p>
      <button type="button" disabled>Load all users (API unavailable)</button>{' '}
      <button type="button" disabled>Retry user list (API unavailable)</button>
      <UserBrowser
        users={users}
        selectedId={selectedId}
        onSelect={setSelectedId}
        title="Signed-in account only"
        emptyMessage="Your profile did not include a stable user ID. No user list is available."
      />
      {selectedUser && (
        <UserDetails
          user={selectedUser}
          canEdit={false}
          canChangeStatus={false}
          pending={false}
        />
      )}
      {!showForm && (
        <button type="button" onClick={() => setShowForm(true)}>
          Open learner form draft
        </button>
      )}
      {showForm && (
        <UserForm
          mode="create"
          canSubmit={false}
          pending={false}
          onCancel={() => setShowForm(false)}
        />
      )}
    </section>
  )
}

export default UserManagement
