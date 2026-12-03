import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiRequest, makeApiError } from '../services/api.js'

function requireData(response, key) {
  const value = response?.data?.[key]
  if (!value) throw makeApiError('The server response is missing ' + key + '.', 0)
  return value
}

function LearnerCoursePage({ session, onUnauthorized, onEnrollmentsChanged }) {
  const { courseId } = useParams()
  const [result, setResult] = useState({ status: 'loading', course: null, enrollment: null, modules: [], error: '' })
  const [mutation, setMutation] = useState({ pending: false, error: '', message: '' })
  const [refresh, setRefresh] = useState(0)
  const signal = session.controller.signal

  useEffect(() => {
    let active = true
    const options = { token: session.token, signal, onUnauthorized }
    async function load() {
      setResult({ status: 'loading', course: null, enrollment: null, modules: [], error: '' })
      try {
        const [courseResponse, enrollmentResponse] = await Promise.all([
          apiRequest('/courses/' + encodeURIComponent(courseId), { signal }),
          apiRequest('/enrollments/me', options),
        ])
        const course = requireData(courseResponse, 'course')
        const enrollments = requireData(enrollmentResponse, 'enrollments')
        if (!Array.isArray(enrollments)) throw makeApiError('The server returned invalid enrollments.', 0)
        const enrollment = enrollments.find((item) =>
          String(item.course?._id || item.course?.id || item.course) === courseId && item.status === 'active') || null
        let modules = []
        if (enrollment) {
          const moduleResponse = await apiRequest('/courses/' + encodeURIComponent(courseId) + '/modules', { signal })
          modules = requireData(moduleResponse, 'modules')
          if (!Array.isArray(modules)) throw makeApiError('The server returned invalid modules.', 0)
        }
        if (active && !signal.aborted) setResult({ status: 'success', course, enrollment, modules, error: '' })
      } catch (error) {
        if (active && !signal.aborted) setResult({ status: 'error', course: null, enrollment: null, modules: [],
          error: error.isApiError ? error.message : 'Unable to load course details.' })
      }
    }
    load()
    return () => { active = false }
  }, [courseId, session, signal, onUnauthorized, refresh])

  async function toggleEnrollment() {
    if (mutation.pending) return
    const enrollment = result.enrollment
    setMutation({ pending: true, error: '', message: '' })
    try {
      const path = enrollment
        ? '/enrollments/' + encodeURIComponent(enrollment._id || enrollment.id) + '/cancel'
        : '/enrollments/courses/' + encodeURIComponent(courseId) + '/enroll'
      const response = await apiRequest(path, {
        method: enrollment ? 'PATCH' : 'POST', token: session.token, signal, onUnauthorized,
      })
      const nextEnrollment = requireData(response, 'enrollment')
      if (signal.aborted) return
      setResult((previous) => ({ ...previous, enrollment: enrollment ? null : nextEnrollment, modules: [] }))
      setMutation({ pending: false, error: '', message: enrollment ? 'Enrollment cancelled.' : 'Enrolled in course.' })
      onEnrollmentsChanged()
      if (!enrollment) {
        try {
          const moduleResponse = await apiRequest('/courses/' + encodeURIComponent(courseId) + '/modules', { signal })
          const modules = requireData(moduleResponse, 'modules')
          if (!Array.isArray(modules)) throw makeApiError('The server returned invalid modules.', 0)
          if (!signal.aborted) setResult((previous) => ({ ...previous, modules }))
        } catch (error) {
          if (!signal.aborted) setMutation({ pending: false, error: error.isApiError ? error.message : 'Unable to load modules.',
            message: 'Enrolled in course.' })
        }
      }
    } catch (error) {
      if (!signal.aborted) setMutation({ pending: false, error: error.isApiError ? error.message : 'Unable to update enrollment.', message: '' })
    }
  }

  return <section aria-labelledby="learner-course-heading">
    <p><Link to="/courses">Back to courses</Link></p>
    {result.status === 'loading' && <p role="status">Loading course details…</p>}
    {result.status === 'error' && <><p role="alert">{result.error}</p>
      <button type="button" onClick={() => setRefresh((value) => value + 1)}>Retry</button></>}
    {result.status === 'success' && <>
      <h2 id="learner-course-heading">{result.course.title}</h2>
      <p>{result.course.description || 'No description provided.'}</p>
      <p>Category: {result.course.category || 'Not provided'}</p>
      <p>Level: {result.course.level || 'Not provided'}</p>
      {result.course.estimatedDuration != null && <p>Estimated duration: {result.course.estimatedDuration} minutes</p>}
      {Array.isArray(result.course.objectives) && result.course.objectives.length > 0 &&
        <section><h3>Learning objectives</h3><ul>{result.course.objectives.map((item, index) =>
          <li key={index}>{item}</li>)}</ul></section>}
      <p role="status">{result.enrollment ? 'You are enrolled in this course.' : 'Enroll to access course modules.'}</p>
      <button type="button" disabled={mutation.pending} onClick={toggleEnrollment}>
        {mutation.pending ? 'Saving…' : result.enrollment ? 'Cancel enrollment' : 'Enroll in course'}
      </button>
      {mutation.error && <p role="alert">{mutation.error}</p>}
      {mutation.message && <p role="status">{mutation.message}</p>}
      {result.enrollment && <section><h3>Modules</h3>
        {result.modules.length ? <ol>{result.modules.map((module, index) =>
          <li key={module._id || module.id || index}><strong>{module.title || 'Module ' + (index + 1)}</strong>
            {module.description && <p>{module.description}</p>}</li>)}</ol> : <p>No published modules yet.</p>}
      </section>}
    </>}
  </section>
}

export default LearnerCoursePage
