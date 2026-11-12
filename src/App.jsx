import { useState } from 'react'
import AppShell from './components/AppShell.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import LearnerLayout from './components/LearnerLayout.jsx'
import { courses, users } from './data/mockData.js'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('Login is not connected yet.')
  }

  return (
    <section aria-labelledby="login-heading">
      <h2 id="login-heading">Log in</h2>
      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="email">Email</label>{' '}
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="password">Password</label>{' '}
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </p>
        <button type="submit">Log in</button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
  )
}

function App() {
  // The preview choice is local UI state. It never represents a signed-in user.
  const [preview, setPreview] = useState(null)

  if (preview) {
    return (
      <AppShell onExitPreview={() => setPreview(null)}>
        {preview === 'admin' ? (
          <AdminLayout users={users} courses={courses} />
        ) : (
          <LearnerLayout courses={courses} />
        )}
      </AppShell>
    )
  }

  return (
    <main>
      <h1>EduLearn LMS</h1>
      <LoginForm />
      <section aria-labelledby="preview-heading">
        <h2 id="preview-heading">Development-only layout previews</h2>
        <p>These previews are not authenticated sessions.</p>
        <button type="button" onClick={() => setPreview('admin')}>
          Preview admin layout (development only)
        </button>{' '}
        <button type="button" onClick={() => setPreview('learner')}>
          Preview learner layout (development only)
        </button>
      </section>
    </main>
  )
}

export default App
