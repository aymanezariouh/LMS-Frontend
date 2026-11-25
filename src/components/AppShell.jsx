import { NavLink } from 'react-router'

function AppShell(props) {
  const user = props.user
  const navigation = props.navigation
  const onLogout = props.onLogout
  const children = props.children
  let displayName = 'user'
  if (typeof user.name === 'string' && user.name) {
    displayName = user.name
  } else if (typeof user.email === 'string' && user.email) {
    displayName = user.email
  }

  const navigationButtons = []
  for (let index = 0; index < navigation.length; index += 1) {
    const item = navigation[index]
    navigationButtons.push(
      <NavLink key={item.path} to={item.path} autoFocus={index === 0}>
        {item.label}
      </NavLink>,
    )
  }

  return (
    <>
      <header>
        <h1>EduLearn LMS</h1>
        <p role="status">Signed in as {displayName}</p>
        {navigation.length > 0 && (
          <nav aria-label="Main navigation">
            {navigationButtons}
          </nav>
        )}
        <button type="button" onClick={onLogout}>Log out</button>
      </header>
      <main>{children}</main>
    </>
  )
}

export default AppShell
