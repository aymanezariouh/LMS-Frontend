import { useEffect, useState } from 'react'
import AppShell from './components/AppShell.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import LearnerLayout from './components/LearnerLayout.jsx'
import CourseSection from './components/CourseSection.jsx'
import CourseModules from './components/CourseModules.jsx'
import ProfilePage from './components/ProfilePage.jsx'
import RegisterForm from './components/RegisterForm.jsx'
import ProtectedView from './components/ProtectedView.jsx'
import { makeApiError, apiRequest } from './services/api.js'
import { pathForView, viewFromPath } from './navigation.js'

function defaultView(role) {
  if (role === 'admin' || role === 'trainer') return 'courses'
  if (role === 'learner') return 'my-courses'
  return 'profile'
}

function readSavedSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('lms-session'))
    if (!saved || typeof saved.token !== 'string' || !saved.token ||
        !saved.user || typeof saved.user.role !== 'string') return null
    return { token: saved.token, user: saved.user, controller: new AbortController() }
  } catch {
    sessionStorage.removeItem('lms-session')
    return null
  }
}

function emptyResult() {
  return { status: 'idle', items: [], error: '' }
}

function emptyMutation() {
  return { status: 'idle', error: '', message: '' }
}

function readCourses(response, key) {
  if (!response || !response.data || !Array.isArray(response.data[key])) {
    throw makeApiError('The server response is missing ' + key + '.', 0)
  }
  const items = []
  for (const record of response.data[key]) {
    let course = record
    if (key === 'enrollments') {
      course = null
      if (record) course = record.course
    }
    let recordName = 'course'
    if (key === 'enrollments') recordName = 'enrolment'
    if (!course || typeof course !== 'object') {
      throw makeApiError('The server returned an invalid ' + recordName + '.', 0)
    }
    const id = course._id || course.id
    if (typeof id !== 'string' || !id || typeof course.title !== 'string') {
      throw makeApiError('The server returned an invalid ' + recordName + '.', 0)
    }
    const item = Object.assign({}, course)
    item.listId = id
    if (key === 'enrollments') {
      item.enrollmentStatus = record.status
      item.enrolledAt = record.enrolledAt
    }
    items.push(item)
  }
  return items
}

function LoginForm(props) {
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
      const login = await apiRequest('/auth/login', {
        method: 'POST', body: { email: email, password: password },
      })
      if (!login || typeof login.token !== 'string' || !login.token) {
        throw makeApiError('The login response is missing a token.', 0)
      }
      const profile = await apiRequest('/profiles/me', { token: login.token })
      const user = profile && profile.data && profile.data.user
      if (!user || typeof user !== 'object' || Array.isArray(user) ||
          typeof user.role !== 'string' || !user.role.trim()) {
        throw makeApiError('The profile response is missing a user role.', 0)
      }
      if (typeof user.accountStatus === 'string' &&
          user.accountStatus.trim().toLowerCase() !== 'active') {
        throw makeApiError('This account is not active. Contact an administrator.', 403)
      }
      nextSession = { token: login.token, user: user }
    } catch (requestError) {
      if (requestError && requestError.isApiError) setError(requestError.message)
      else setError('Login failed. Please try again.')
    } finally {
      setPassword('')
      setLoading(false)
    }
    if (nextSession) props.onLogin(nextSession)
  }

  function changeEmail(event) { setEmail(event.target.value) }
  function changePassword(event) { setPassword(event.target.value) }

  let buttonText = 'Log in'
  let loadingText = ''
  if (loading) {
    buttonText = 'Logging in…'
    loadingText = 'Logging in…'
  }
  return (
    <section aria-labelledby="login-heading">
      <h2 id="login-heading">Log in</h2>
      <form onSubmit={handleSubmit}>
        <p><label htmlFor="email">Email</label>{' '}
          <input id="email" name="email" type="email" autoComplete="email" autoFocus
            required disabled={loading} value={email} onChange={changeEmail} /></p>
        <p><label htmlFor="password">Password</label>{' '}
          <input id="password" name="password" type="password" autoComplete="current-password"
            required disabled={loading} value={password} onChange={changePassword} /></p>
        <button type="submit" disabled={loading}>{buttonText}</button>
      </form>
      <p role="status">{loadingText}</p>
      {error && <p role="alert">{error}</p>}
      <p>New here? <button type="button" onClick={props.onRegister}>Create an account</button></p>
    </section>
  )
}

function App() {
  const [session, setSession] = useState(readSavedSession)
  const [currentView, setCurrentView] = useState(() => {
    const view = viewFromPath(window.location.pathname)
    if (!session && view !== 'register') return 'login'
    if (session && (view === 'login' || view === 'register')) {
      return defaultView(session.user.role.trim().toLowerCase())
    }
    return view
  })
  const [adminCourses, setAdminCourses] = useState(emptyResult)
  const [catalogCourses, setCatalogCourses] = useState(emptyResult)
  const [myCourses, setMyCourses] = useState(emptyResult)
  const [courseMutation, setCourseMutation] = useState(emptyMutation)
  const [selection, setSelection] = useState({ view: 'login', id: null, notice: '' })

  useEffect(() => {
    const path = pathForView(currentView)
    if (window.location.pathname !== path) window.history.replaceState({}, '', path)
  }, [currentView])

  useEffect(() => {
    function handleBackOrForward() {
      let view = viewFromPath(window.location.pathname)
      if (session && (view === 'login' || view === 'register')) {
        view = defaultView(session.user.role.trim().toLowerCase())
      }
      if (!session && view !== 'register') view = 'login'
      setCurrentView(view)
      setSelection({ view, id: null, notice: '' })
    }
    window.addEventListener('popstate', handleBackOrForward)
    return () => window.removeEventListener('popstate', handleBackOrForward)
  }, [session])

  function changeView(view, replace = false) {
    const path = pathForView(view)
    if (replace) window.history.replaceState({}, '', path)
    else window.history.pushState({}, '', path)
    setCurrentView(view)
    setSelection({ view, id: null, notice: '' })
  }

  function resetCourseState() {
    setAdminCourses(emptyResult())
    setCatalogCourses(emptyResult())
    setMyCourses(emptyResult())
    setCourseMutation(emptyMutation())
  }

  function handleLogin(nextSession) {
    const role = nextSession.user.role.trim().toLowerCase()
    nextSession.controller = new AbortController()
    sessionStorage.setItem('lms-session', JSON.stringify({ token: nextSession.token, user: nextSession.user }))
    setSession(nextSession)
    resetCourseState()
    changeView(defaultView(role), true)
  }

  function handleLogout() {
    if (session) session.controller.abort()
    sessionStorage.removeItem('lms-session')
    setSession(null)
    resetCourseState()
    changeView('login', true)
  }

  function handleNavigate(view) {
    if (view === currentView) return
    changeView(view)
  }

  async function loadCourses(path, key, setResult, view, needsToken, preferredId) {
    if (!session || session.controller.signal.aborted) return false
    const signal = session.controller.signal
    setResult({ status: 'loading', items: [], error: '' })
    try {
      const options = { signal: signal }
      if (needsToken) {
        options.token = session.token
        options.onUnauthorized = handleLogout
      }
      const response = await apiRequest(path, options)
      if (signal.aborted) return false
      const items = readCourses(response, key)
      if (signal.aborted) return false
      setResult({ status: 'success', items: items, error: '' })
      setSelection(function (previous) {
        if (previous.view !== view) return previous
        const id = preferredId || previous.id
        if (!id) return previous
        for (const course of items) {
          if (course.listId === id) return { view: view, id: id, notice: '' }
        }
        return { view: view, id: null,
          notice: 'The selected course is not in the refreshed list, so its selection was cleared.' }
      })
      return true
    } catch (requestError) {
      if (signal.aborted) return false
      let message = 'Unable to load courses. Please try again.'
      if (requestError && requestError.isApiError) message = requestError.message
      setResult({ status: 'error', items: [], error: message })
      return false
    }
  }

  function loadAdminCourses() {
    return loadCourses('/trainer/Courses', 'courses', setAdminCourses, 'courses', true)
  }
  function loadCatalog() {
    return loadCourses('/courses', 'courses', setCatalogCourses, 'catalog', false)
  }
  function loadMyCourses() {
    return loadCourses('/enrollments/me', 'enrollments', setMyCourses, 'my-courses', true)
  }

  async function mutateCourse(action, courseId, body) {
    if (!session || session.controller.signal.aborted || courseMutation.status === 'pending') return false
    let path = ''
    let method = 'PATCH'
    if (action === 'create') {
      path = '/courses'
      method = 'POST'
    } else if (courseId) {
      const coursePath = '/courses/' + encodeURIComponent(courseId)
      if (action === 'edit') path = coursePath
      if (action === 'publish') path = coursePath + '/publish'
      if (action === 'unpublish') path = coursePath + '/unpublish'
      if (action === 'archive') path = coursePath + '/archived'
    }
    if (!path) return false

    const signal = session.controller.signal
    setCourseMutation({ status: 'pending', error: '', message: '' })
    try {
      const options = { method: method, token: session.token,
        signal: signal, onUnauthorized: handleLogout }
      if (body) options.body = body
      const response = await apiRequest(path, options)
      if (signal.aborted) return false
      if (!response || !response.data || !response.data.course ||
          typeof response.data.course !== 'object') {
        throw makeApiError('The server did not confirm the course change.', 0)
      }

      let preferredId = courseId
      if (action === 'create') {
        preferredId = response.data.course._id || response.data.course.id
        if (typeof preferredId !== 'string') preferredId = null
      }
      const refreshed = await loadCourses(
        '/trainer/Courses', 'courses', setAdminCourses, 'courses', true, preferredId,
      )
      if (signal.aborted) return false
      if (!refreshed) {
        setCourseMutation({ status: 'error',
          error: 'Course change confirmed, but the list could not refresh. Choose Retry.', message: '' })
        return true
      }
      if (action === 'create' && !preferredId) {
        setSelection(function (previous) {
          if (previous.view !== 'courses') return previous
          return { view: 'courses', id: null,
            notice: 'The server did not return a course ID. Select the new course from the refreshed list.' }
        })
      }
      const messages = { create: 'created as a draft', edit: 'updated', publish: 'published',
        unpublish: 'unpublished', archive: 'archived' }
      setCourseMutation({ status: 'success', error: '', message: 'Course ' + messages[action] + '.' })
      return true
    } catch (requestError) {
      if (signal.aborted) return false
      let message = 'Unable to change the course. Please try again.'
      if (requestError && requestError.isApiError) message = requestError.message
      setCourseMutation({ status: 'error', error: message, message: '' })
      return false
    }
  }

  function selectAdminCourse(id) { setSelection({ view: 'courses', id: id, notice: '' }) }
  function selectLearnerCourse(id) { setSelection({ view: currentView, id: id, notice: '' }) }
  function resetMutation() { setCourseMutation(emptyMutation()) }

  if (!session) {
    return <main><h1>EduLearn LMS</h1>
      {currentView === 'register'
        ? <RegisterForm onLoginLink={() => handleNavigate('login')} />
        : <LoginForm onLogin={handleLogin} onRegister={() => handleNavigate('register')} />}
    </main>
  }

  const role = session.user.role.trim().toLowerCase()
  let selectedId = null
  let selectionNotice = ''
  if (selection.view === currentView) {
    selectedId = selection.id
    selectionNotice = selection.notice
  }

  let navigation = []
  let page
  if (role === 'admin' || role === 'trainer') {
    navigation = [{ id: 'courses', label: 'Courses' }]
    if (role === 'admin') navigation.unshift({ id: 'users', label: 'Users' })
    navigation.push({ id: 'catalog', label: 'Published courses' })
    navigation.push({ id: 'modules', label: 'Modules' })
    navigation.push({ id: 'profile', label: 'Profile' })
  } else if (role === 'learner') {
    navigation = [{ id: 'my-courses', label: 'My courses' },
      { id: 'catalog', label: 'Published courses' },
      { id: 'modules', label: 'Modules' }, { id: 'profile', label: 'Profile' }]
  }

  if (currentView === 'profile') {
    page = <ProfilePage user={session.user} />
  } else if (currentView === 'modules') {
    page = <CourseModules />
  } else if (currentView === 'catalog') {
    page = <CourseSection headingId="published-courses-heading"
      title="Published courses" description="Published courses loaded from the backend."
      result={catalogCourses} selectedId={selectedId} selectionNotice={selectionNotice}
      onSelect={selectLearnerCourse} onLoad={loadCatalog} />
  } else if (role === 'admin' || role === 'trainer') {
    page = (
      <ProtectedView session={session} allowedRoles={['admin', 'trainer']}>
        <AdminLayout currentView={currentView} currentUser={session.user}
          role={role}
          courseResult={adminCourses} selectedId={selectedId} selectionNotice={selectionNotice}
          onSelectCourse={selectAdminCourse} onLoadCourses={loadAdminCourses}
          mutationResult={courseMutation} onMutateCourse={mutateCourse}
          onResetMutation={resetMutation} />
      </ProtectedView>
    )
  } else if (role === 'learner') {
    page = (
      <ProtectedView session={session} allowedRoles={['learner']}>
        <LearnerLayout user={session.user} currentView={currentView}
          catalogResult={catalogCourses} enrollmentResult={myCourses}
          selectedId={selectedId} selectionNotice={selectionNotice}
          onSelectCourse={selectLearnerCourse} onLoadCatalog={loadCatalog}
          onLoadEnrollments={loadMyCourses} />
      </ProtectedView>
    )
  } else {
    page = <section aria-labelledby="unsupported-role-heading">
      <h2 id="unsupported-role-heading">Unsupported role</h2>
      <p>Your account role does not have a view in this frontend yet. Contact an administrator.</p>
    </section>
  }

  if (navigation.length > 0 && !navigation.some((item) => item.id === currentView)) {
    page = <p role="alert">Access denied.</p>
  }

  return (
    <AppShell user={session.user} navigation={navigation} currentView={currentView}
      onNavigate={handleNavigate} onLogout={handleLogout}>
      {page}
    </AppShell>
  )
}

export default App
