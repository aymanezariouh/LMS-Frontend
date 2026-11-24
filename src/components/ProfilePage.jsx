function ProfilePage({ user }) {
  return (
    <section aria-labelledby="profile-heading">
      <h2 id="profile-heading">My profile</h2>
      <dl>
        <dt>Name</dt><dd>{user.name || 'Not provided'}</dd>
        <dt>Email</dt><dd>{user.email || 'Not provided'}</dd>
        <dt>Role</dt><dd>{user.role}</dd>
        <dt>Account status</dt><dd>{user.accountStatus || user.status || 'Not provided'}</dd>
      </dl>
    </section>
  )
}

export default ProfilePage
