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
        <p>Signed in as {displayName}</p>
        {navigation.length > 0 && (
          <nav aria-label="Main navigation">
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={currentView === item.id}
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
