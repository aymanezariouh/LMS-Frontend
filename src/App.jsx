import { useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import AppShell from './components/AppShell.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import LearnerLayout from './components/LearnerLayout.jsx'
import CourseSection from './components/CourseSection.jsx'
import CourseModules from './components/CourseModules.jsx'
import ProfilePage from './components/ProfilePage.jsx'
import LoginForm from './components/LoginForm.jsx'
import RegisterForm from './components/RegisterForm.jsx'
import ProtectedView from './components/ProtectedView.jsx'
import { makeApiError, apiRequest } from './services/api.js'

function homePath(role) {
  if (role === 'admin' || role === 'trainer') return '/admin/courses'
  if (role === 'learner') return '/enrollments/my'
  return '/unsupported'
}

function readSavedSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('lms-session'))
    if (!saved) return null
    if (typeof saved.token !== 'string' || !saved.token) return null
    if (!saved.user || typeof saved.user.role !== 'string') return null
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
  if (!response || !response.data) {
    throw makeApiError('The server response is missing ' + key + '.', 0)
  }
  const records = response.data[key]
  if (!Array.isArray(records)) {
    throw makeApiError('The server response is missing ' + key + '.', 0)
  }
  const items = []
  for (const record of records) {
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
    // Copy the API course before adding the ID used by the list buttons.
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

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const [session, setSession] = useState(readSavedSession)
  const [adminCourses, setAdminCourses] = useState(emptyResult)
  const [catalogCourses, setCatalogCourses] = useState(emptyResult)
  const [myCourses, setMyCourses] = useState(emptyResult)
  const [courseMutation, setCourseMutation] = useState(emptyMutation)
  const [selection, setSelection] = useState({ path: '', id: null, notice: '' })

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
    setSelection({ path: '', id: null, notice: '' })
    navigate(homePath(role), { replace: true })
  }

  function handleLogout() {
    if (session) session.controller.abort()
    sessionStorage.removeItem('lms-session')
    setSession(null)
    resetCourseState()
    setSelection({ path: '', id: null, notice: '' })
    navigate('/login', { replace: true })
  }

  async function loadCourses(settings) {
    if (!session || session.controller.signal.aborted) return false
    const signal = session.controller.signal
    settings.setResult({ status: 'loading', items: [], error: '' })
    try {
      const options = { signal: signal }
      if (settings.needsToken) {
        options.token = session.token
        options.onUnauthorized = handleLogout
      }
      const response = await apiRequest(settings.path, options)
      if (signal.aborted) return false
      const items = readCourses(response, settings.responseKey)
      if (signal.aborted) return false
      settings.setResult({ status: 'success', items: items, error: '' })
      setSelection(function (previous) {
        if (previous.path !== settings.pagePath) return previous
        const id = settings.preferredId || previous.id
        if (!id) return previous
        for (const course of items) {
          if (course.listId === id) return { path: settings.pagePath, id: id, notice: '' }
        }
        return { path: settings.pagePath, id: null,
          notice: 'The selected course is not in the refreshed list, so its selection was cleared.' }
      })
      return true
    } catch (requestError) {
      if (signal.aborted) return false
      let message = 'Unable to load courses. Please try again.'
      if (requestError && requestError.isApiError) message = requestError.message
      settings.setResult({ status: 'error', items: [], error: message })
      return false
    }
  }

  function loadAdminCourses() {
    return loadCourses({
      path: '/trainer/Courses',
      responseKey: 'courses',
      setResult: setAdminCourses,
      pagePath: '/admin/courses',
      needsToken: true,
    })
  }
  function loadCatalog() {
    return loadCourses({
      path: '/courses',
      responseKey: 'courses',
      setResult: setCatalogCourses,
      pagePath: '/courses',
      needsToken: false,
    })
  }
  function loadMyCourses() {
    return loadCourses({
      path: '/enrollments/me',
      responseKey: 'enrollments',
      setResult: setMyCourses,
      pagePath: '/enrollments/my',
      needsToken: true,
    })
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
      const refreshed = await loadCourses({
        path: '/trainer/Courses',
        responseKey: 'courses',
        setResult: setAdminCourses,
        pagePath: '/admin/courses',
        needsToken: true,
        preferredId: preferredId,
      })
      if (signal.aborted) return false
      if (!refreshed) {
        setCourseMutation({ status: 'error',
          error: 'Course change confirmed, but the list could not refresh. Choose Retry.', message: '' })
        return true
      }
      if (action === 'create' && !preferredId) {
        setSelection(function (previous) {
          if (previous.path !== '/admin/courses') return previous
          return { path: '/admin/courses', id: null,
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

  function selectAdminCourse(id) { setSelection({ path: '/admin/courses', id: id, notice: '' }) }
  function selectLearnerCourse(id) { setSelection({ path: location.pathname, id: id, notice: '' }) }
  function resetMutation() { setCourseMutation(emptyMutation()) }

  const role = session ? session.user.role.trim().toLowerCase() : ''
  let selectedId = null
  let selectionNotice = ''
  if (selection.path === location.pathname) {
    selectedId = selection.id
    selectionNotice = selection.notice
  }

  let navigation = []
  if (role === 'admin' || role === 'trainer') {
    navigation = [{ path: '/admin/courses', label: 'Courses' }]
    if (role === 'admin') navigation.unshift({ path: '/admin/users', label: 'Users' })
    navigation.push({ path: '/courses', label: 'Published courses' })
    navigation.push({ path: '/courses/modules', label: 'Modules' })
    navigation.push({ path: '/profile', label: 'Profile' })
  } else if (role === 'learner') {
    navigation = [{ path: '/enrollments/my', label: 'My courses' },
      { path: '/courses', label: 'Published courses' },
      { path: '/courses/modules', label: 'Modules' },
      { path: '/profile', label: 'Profile' }]
  }

  const currentUser = session ? session.user : null
  const startPath = session ? homePath(role) : '/login'

  let loginPage = (
    <main>
      <h1>EduLearn LMS</h1>
      <LoginForm onLogin={handleLogin} onRegister={() => navigate('/register')} />
    </main>
  )
  let registerPage = (
    <main>
      <h1>EduLearn LMS</h1>
      <RegisterForm onLoginLink={() => navigate('/login')} />
    </main>
  )
  let privateLayout = <Navigate to="/login" replace />
  if (session) {
    loginPage = <Navigate to={startPath} replace />
    registerPage = <Navigate to={startPath} replace />
    privateLayout = (
      <AppShell user={currentUser} navigation={navigation} onLogout={handleLogout}>
        <Outlet />
      </AppShell>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={startPath} replace />} />
      <Route path="/login" element={loginPage} />
      <Route path="/register" element={registerPage} />

      <Route element={privateLayout}>
        <Route path="/profile" element={<ProfilePage user={currentUser} />} />
        <Route path="/courses/modules" element={<CourseModules />} />
        <Route path="/courses" element={
          <CourseSection headingId="published-courses-heading"
            title="Published courses" description="Published courses loaded from the backend."
            result={catalogCourses} selectedId={selectedId} selectionNotice={selectionNotice}
            onSelect={selectLearnerCourse} onLoad={loadCatalog} />
        } />
        <Route path="/admin/users" element={
          <ProtectedView session={session} allowedRoles={['admin']}>
            <AdminLayout currentView="users" currentUser={currentUser} role={role} />
          </ProtectedView>
        } />
        <Route path="/admin/courses" element={
          <ProtectedView session={session} allowedRoles={['admin', 'trainer']}>
            <AdminLayout currentView="courses" currentUser={currentUser} role={role}
              courseResult={adminCourses} selectedId={selectedId} selectionNotice={selectionNotice}
              onSelectCourse={selectAdminCourse} onLoadCourses={loadAdminCourses}
              mutationResult={courseMutation} onMutateCourse={mutateCourse}
              onResetMutation={resetMutation} />
          </ProtectedView>
        } />
        <Route path="/enrollments/my" element={
          <ProtectedView session={session} allowedRoles={['learner']}>
            <LearnerLayout user={currentUser} currentView="my-courses"
              enrollmentResult={myCourses} selectedId={selectedId}
              selectionNotice={selectionNotice} onSelectCourse={selectLearnerCourse}
              onLoadEnrollments={loadMyCourses} />
          </ProtectedView>
        } />
        <Route path="/unsupported" element={
          <section aria-labelledby="unsupported-role-heading">
            <h2 id="unsupported-role-heading">Unsupported role</h2>
            <p>Your account role does not have a view in this frontend yet. Contact an administrator.</p>
          </section>
        } />
      </Route>
      <Route path="*" element={<Navigate to={startPath} replace />} />
    </Routes>
  )
}

export default App
