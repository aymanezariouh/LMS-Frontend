function AppShell(props) {
  const user = props.user
  const navigation = props.navigation
  const currentView = props.currentView
  const onNavigate = props.onNavigate
  const onLogout = props.onLogout
  const children = props.children
  let displayName = 'user'
  if (typeof user.name === 'string' && user.name) {
    displayName = user.name
  } else if (typeof user.email === 'string' && user.email) {
    displayName = user.email
  }

  function navigate(event) { onNavigate(event.currentTarget.value) }

  const navigationButtons = []
  for (let index = 0; index < navigation.length; index += 1) {
    const item = navigation[index]
    let currentPage
    if (currentView === item.id) currentPage = 'page'
    navigationButtons.push(
      <button key={item.id} type="button" value={item.id} autoFocus={index === 0}
        aria-current={currentPage} onClick={navigate}>{item.label}</button>,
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
