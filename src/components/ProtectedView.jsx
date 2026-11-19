function ProtectedView(props) {
  const session = props.session
  const allowedRoles = props.allowedRoles
  const children = props.children
  if (!session) {
    return <p>Please log in to view this page.</p>
  }

  let role = ''
  if (session.user && typeof session.user.role === 'string') {
    role = session.user.role.trim().toLowerCase()
  }

  if (!allowedRoles.includes(role)) {
    return <p role="alert">Access denied.</p>
  }

  return children
}

export default ProtectedView
