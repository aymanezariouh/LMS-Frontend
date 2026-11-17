function UserDetails({ user, onEdit, onChangeStatus, canEdit, canChangeStatus, pending }) {
  const isLearner = user.role === 'learner'

  return (
    <section aria-labelledby="user-details-heading">
      <h4 id="user-details-heading">Account details</h4>
      <dl>
        <dt>Name</dt><dd>{user.name || 'Not provided'}</dd>
        <dt>Email</dt><dd>{user.email || 'Not provided'}</dd>
        <dt>Role</dt><dd>{user.role || 'Not provided'}</dd>
        <dt>Account status</dt><dd>{user.accountStatus || 'Not provided'}</dd>
      </dl>
      {isLearner ? (
        <>
          <button type="button" onClick={onEdit} disabled={!canEdit || pending}>
            {canEdit ? 'Edit learner' : 'Edit learner (unavailable)'}
          </button>{' '}
          <button type="button" onClick={onChangeStatus} disabled={!canChangeStatus || pending}>
            {canChangeStatus ? 'Change account status' : 'Change account status (unavailable)'}
          </button>
          {(!canEdit || !canChangeStatus) && (
            <p>Modification is unavailable until admin user routes and permissions are documented.</p>
          )}
        </>
      ) : (
        <p>Admin and trainer accounts are view-only here.</p>
      )}
    </section>
  )
}

export default UserDetails
