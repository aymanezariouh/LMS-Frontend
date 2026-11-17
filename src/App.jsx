import { useState } from 'react'
import AppShell from './components/AppShell.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import LearnerLayout from './components/LearnerLayout.jsx'
import ProtectedView from './components/ProtectedView.jsx'
import { ApiError, apiRequest } from './services/api.js'

const emptyResult = () => ({ status: 'idle', items: [], error: '' })
const emptyMutation = () => ({ status: 'idle', error: '', message: '' })

function coursesFromResponse(response, key) {
  const records = response?.data?.[key]
  if (!Array.isArray(records)) {
    throw new ApiError(`The server response is missing ${key}.`, 0)
  }

  return records.map((record) => {
    const isEnrollment = key === 'enrollments'
    const course = isEnrollment ? record?.course : record
    // Select by the course ID, even when the list came from enrolment records.
    const listId = course?._id || course?.id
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
      if (typeof user.accountStatus === 'string' && user.accountStatus.trim().toLowerCase() !== 'active') {
        throw new ApiError('This account is not active. Contact an administrator.', 403)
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
            autoFocus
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
      <p role="status">{loading ? 'Logging in…' : ''}</p>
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
  const [courseMutation, setCourseMutation] = useState(emptyMutation)
  const [selection, setSelection] = useState({ view: 'login', id: null, notice: '' })

  function handleLogin(nextSession) {
    const role = nextSession.user.role.trim().toLowerCase()
    setSession({ ...nextSession, controller: new AbortController() })
    setAdminCourses(emptyResult())
    setCatalogCourses(emptyResult())
    setMyCourses(emptyResult())
    setCourseMutation(emptyMutation())
    const view = role === 'admin' ? 'users' : role === 'learner' ? 'my-courses' : 'unsupported'
    setSelection({ view, id: null, notice: '' })
    setCurrentView(view)
  }

  function handleLogout() {
    session?.controller.abort()
    setSession(null)
    setCurrentView('login')
    setAdminCourses(emptyResult())
    setCatalogCourses(emptyResult())
    setMyCourses(emptyResult())
    setCourseMutation(emptyMutation())
    setSelection({ view: 'login', id: null, notice: '' })
    // Protected components also unmount, clearing their local filters.
  }

  function handleNavigate(view) {
    if (view === currentView) return
    setCurrentView(view)
    setSelection({ view, id: null, notice: '' })
  }

  async function loadCourses(path, key, setResult, view, protectedRequest = true, preferredId = null) {
    if (!session || session.controller.signal.aborted) return false
    const signal = session.controller.signal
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
      setSelection((previous) => {
        if (previous.view !== view) return previous
        const id = preferredId || previous.id
        if (!id) return previous
        return items.some((course) => course.listId === id)
          ? { view, id, notice: '' }
          : { view, id: null, notice: 'The selected course is not in the refreshed list, so its selection was cleared.' }
      })
      return true
    } catch (requestError) {
      if (signal.aborted) return false
      setResult({
        status: 'error',
        items: [],
        error: requestError instanceof ApiError
          ? requestError.message
          : 'Unable to load courses. Please try again.',
      })
      return false
    }
  }

  async function mutateCourse(action, courseId, body) {
    if (!session || session.controller.signal.aborted || courseMutation.status === 'pending') {
      return false
    }
    const signal = session.controller.signal
    const coursePath = courseId ? `/courses/${encodeURIComponent(courseId)}` : ''
    const paths = {
      create: '/courses',
      edit: coursePath,
      publish: `${coursePath}/publish`,
      unpublish: `${coursePath}/unpublish`,
      archive: `${coursePath}/archived`,
    }
    if (!Object.hasOwn(paths, action) || (action !== 'create' && !courseId)) return false
    const path = paths[action]
    setCourseMutation({ status: 'pending', error: '', message: '' })

    try {
      const response = await apiRequest(path, {
        method: action === 'create' ? 'POST' : 'PATCH',
        ...(body ? { body } : {}),
        token: session.token,
        signal,
        onUnauthorized: handleLogout,
      })
      if (signal.aborted) return false
      if (!response?.data?.course || typeof response.data.course !== 'object') {
        throw new ApiError('The server did not confirm the course change.', 0)
      }

      const returnedId = response.data.course._id || response.data.course.id
      const preferredId = action !== 'create' ? courseId :
        action === 'create' && typeof returnedId === 'string' ? returnedId : null
      const refreshed = await loadCourses('/trainer/Courses', 'courses', setAdminCourses, 'courses', true, preferredId)
      if (signal.aborted) return false
      if (!refreshed) {
        setCourseMutation({ status: 'error', error: 'Course change confirmed, but the list could not refresh. Choose Retry.', message: '' })
        return true
      }

      if (action === 'create' && !preferredId) {
        setSelection((previous) => previous.view === 'courses'
          ? { view: 'courses', id: null, notice: 'The server did not return a course ID. Select the new course from the refreshed list.' }
          : previous)
      }

      const actionMessage = {
        create: 'created as a draft', edit: 'updated', publish: 'published',
        unpublish: 'unpublished', archive: 'archived',
      }
      setCourseMutation({ status: 'success', error: '', message: `Course ${actionMessage[action]}.` })
      return true
    } catch (requestError) {
      if (signal.aborted) return false
      setCourseMutation({
        status: 'error',
        error: requestError instanceof ApiError ? requestError.message : 'Unable to change the course. Please try again.',
        message: '',
      })
      return false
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
  const selectedId = selection.view === currentView ? selection.id : null
  const selectionNotice = selection.view === currentView ? selection.notice : ''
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
            currentUser={session.user}
            courseResult={adminCourses}
            selectedId={selectedId}
            selectionNotice={selectionNotice}
            onSelectCourse={(id) => setSelection({ view: 'courses', id, notice: '' })}
            onLoadCourses={() => loadCourses('/trainer/Courses', 'courses', setAdminCourses, 'courses')}
            mutationResult={courseMutation}
            onMutateCourse={mutateCourse}
            onResetMutation={() => setCourseMutation(emptyMutation())}
          />
        </ProtectedView>
      ) : role === 'learner' ? (
        <ProtectedView session={session} allowedRoles={['learner']}>
          <LearnerLayout
            user={session.user}
            currentView={currentView}
            catalogResult={catalogCourses}
            enrollmentResult={myCourses}
            selectedId={selectedId}
            selectionNotice={selectionNotice}
            onSelectCourse={(id) => setSelection({ view: currentView, id, notice: '' })}
            onLoadCatalog={() => loadCourses('/courses', 'courses', setCatalogCourses, 'catalog', false)}
            onLoadEnrollments={() => loadCourses('/enrollments/me', 'enrollments', setMyCourses, 'my-courses')}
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
