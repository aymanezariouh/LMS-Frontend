function AppShell({ user, navigation, currentView, onNavigate, onLogout, children }) {
  const displayName = typeof user.name === 'string' && user.name
    ? user.name
    : typeof user.email === 'string' && user.email
      ? user.email
      : 'user'

  return (
    <>
      <header>
        <h1>EduLearn LMS</h1>
        <p role="status">Signed in as {displayName}</p>
        {navigation.length > 0 && (
          <nav aria-label="Main navigation">
            {navigation.map((item, index) => (
              <button
                key={item.id}
                type="button"
                autoFocus={index === 0}
                aria-current={currentView === item.id ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
        <button type="button" onClick={onLogout}>Log out</button>
      </header>
      <main>{children}</main>
    </>
  )
}

export default AppShell
