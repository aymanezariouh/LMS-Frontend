function ProtectedView({ session, allowedRoles, children }) {
  if (!session) {
    return <p>Please log in to view this page.</p>
  }

  const role = typeof session.user?.role === 'string'
    ? session.user.role.trim().toLowerCase()
    : ''

  if (!allowedRoles.includes(role)) {
    return <p role="alert">Access denied.</p>
  }

  return children
}

export default ProtectedView
