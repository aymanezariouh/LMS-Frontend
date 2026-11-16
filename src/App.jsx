import { useState } from 'react'
import AppShell from './components/AppShell.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import LearnerLayout from './components/LearnerLayout.jsx'
import ProtectedView from './components/ProtectedView.jsx'
import { users } from './data/mockData.js'
import { ApiError, apiRequest } from './services/api.js'

const emptyResult = () => ({ status: 'idle', items: [], error: '' })

function coursesFromResponse(response, key) {
  const records = response?.data?.[key]
  if (!Array.isArray(records)) {
    throw new ApiError(`The server response is missing ${key}.`, 0)
  }

  return records.map((record) => {
    const isEnrollment = key === 'enrollments'
    const course = isEnrollment ? record?.course : record
    const listId = isEnrollment ? record?._id || record?.id : course?._id || course?.id
    if (typeof listId !== 'string' || !listId || typeof course?.title !== 'string') {
      throw new ApiError(`The server returned an invalid ${isEnrollment ? 'enrolment' : 'course'}.`, 0)
    }

    return isEnrollment
      ? { ...course, listId, enrollmentStatus: record.status, enrolledAt: record.enrolledAt }
      : { ...course, listId }
  })
}

function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return

    setLoading(true)
    setError('')
    let nextSession = null

    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      })

      // Login currently returns a token and only a user ID. The profile supplies the role.
      const token = response?.token
      if (typeof token !== 'string' || !token) {
        throw new ApiError('The login response is missing a token.', 0)
      }

      const profile = await apiRequest('/profiles/me', { token })
      const user = profile?.data?.user
      if (
        !user || typeof user !== 'object' || Array.isArray(user) ||
        typeof user.role !== 'string' || !user.role.trim()
      ) {
        throw new ApiError('The profile response is missing a user role.', 0)
      }

      nextSession = { token, user }
    } catch (requestError) {
      setError(requestError instanceof ApiError
        ? requestError.message
        : 'Login failed. Please try again.')
    } finally {
      setPassword('')
      setLoading(false)
    }

    if (nextSession) onLogin(nextSession)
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
            disabled={loading}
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
            disabled={loading}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </p>
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

function App() {
  // Keep the server-issued token and user only in memory at the top of the app.
  const [session, setSession] = useState(null)
  const [currentView, setCurrentView] = useState('login')
  const [adminCourses, setAdminCourses] = useState(emptyResult)
  const [catalogCourses, setCatalogCourses] = useState(emptyResult)
  const [myCourses, setMyCourses] = useState(emptyResult)
  const [selectedId, setSelectedId] = useState(null)

  function handleLogin(nextSession) {
    const role = nextSession.user.role.trim().toLowerCase()
    setSession({ ...nextSession, controller: new AbortController() })
    setAdminCourses(emptyResult())
    setCatalogCourses(emptyResult())
    setMyCourses(emptyResult())
    setSelectedId(null)
    setCurrentView(role === 'admin' ? 'users' : role === 'learner' ? 'my-courses' : 'unsupported')
  }

  function handleLogout() {
    session?.controller.abort()
    setSession(null)
    setCurrentView('login')
    setAdminCourses(emptyResult())
    setCatalogCourses(emptyResult())
    setMyCourses(emptyResult())
    setSelectedId(null)
    // Protected components also unmount, clearing their local filters.
  }

  function handleNavigate(view) {
    setCurrentView(view)
    setSelectedId(null)
  }

  async function loadCourses(path, key, setResult, protectedRequest = true) {
    if (!session || session.controller.signal.aborted) return
    const signal = session.controller.signal
    setSelectedId(null)
    setResult({ status: 'loading', items: [], error: '' })

    try {
      const response = await apiRequest(path, {
        signal,
        ...(protectedRequest ? { token: session.token, onUnauthorized: handleLogout } : {}),
      })
      if (signal.aborted) return
      const items = coursesFromResponse(response, key)
      if (signal.aborted) return
      setResult({ status: 'success', items, error: '' })
    } catch (requestError) {
      if (signal.aborted) return
      setResult({
        status: 'error',
        items: [],
        error: requestError instanceof ApiError
          ? requestError.message
          : 'Unable to load courses. Please try again.',
      })
    }
  }

  if (!session) {
    return (
      <main>
        <h1>EduLearn LMS</h1>
        <LoginForm onLogin={handleLogin} />
      </main>
    )
  }

  const role = session.user.role.trim().toLowerCase()
  const navigation = role === 'admin'
    ? [{ id: 'users', label: 'Users' }, { id: 'courses', label: 'Courses' }]
    : role === 'learner'
      ? [{ id: 'my-courses', label: 'My courses' }, { id: 'catalog', label: 'Published courses' }]
      : []

  return (
    <AppShell
      user={session.user}
      navigation={navigation}
      currentView={currentView}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    >
      {role === 'admin' ? (
        <ProtectedView session={session} allowedRoles={['admin']}>
          <AdminLayout
            currentView={currentView}
            users={users}
            courseResult={adminCourses}
            selectedId={selectedId}
            onSelectCourse={setSelectedId}
            onLoadCourses={() => loadCourses('/trainer/Courses', 'courses', setAdminCourses)}
          />
        </ProtectedView>
      ) : role === 'learner' ? (
        <ProtectedView session={session} allowedRoles={['learner']}>
          <LearnerLayout
            currentView={currentView}
            catalogResult={catalogCourses}
            enrollmentResult={myCourses}
            selectedId={selectedId}
            onSelectCourse={setSelectedId}
            onLoadCatalog={() => loadCourses('/courses', 'courses', setCatalogCourses, false)}
            onLoadEnrollments={() => loadCourses('/enrollments/me', 'enrollments', setMyCourses)}
          />
        </ProtectedView>
      ) : (
        <section aria-labelledby="unsupported-role-heading">
          <h2 id="unsupported-role-heading">Unsupported role</h2>
          <p>Your account role does not have a view in this frontend yet. Contact an administrator.</p>
        </section>
      )}
    </AppShell>
  )
}

export default App
