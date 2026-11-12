function AppShell({ children, onExitPreview }) {
  return (
    <>
      <header>
        <h1>EduLearn LMS</h1>
        <p>Development-only preview. This is not an authenticated session.</p>
        <button type="button" onClick={onExitPreview}>
          Return to login
        </button>
      </header>
      <main>{children}</main>
    </>
  )
}

export default AppShell
