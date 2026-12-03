import { useEffect, useState } from 'react'
import CourseSection from './CourseSection.jsx'
import { apiRequest } from '../services/api.js'
import { readCourses } from '../services/courseData.js'

function PublicCoursesPage({ canOpenDetails = false }) {
  const [result, setResult] = useState({ status: 'loading', items: [], error: '' })
  const [selectedId, setSelectedId] = useState(null)
  const [refreshNumber, setRefreshNumber] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCourses() {
      setResult({ status: 'loading', items: [], error: '' })
      try {
        const response = await apiRequest('/courses', { signal: controller.signal })
        if (controller.signal.aborted) return
        const courses = readCourses(response, 'courses')
        setResult({ status: 'success', items: courses, error: '' })
        setSelectedId(function (previousId) {
          for (const course of courses) {
            if (course.listId === previousId) return previousId
          }
          return null
        })
      } catch (error) {
        if (controller.signal.aborted) return
        let message = 'Unable to load courses. Please try again.'
        if (error && error.isApiError) message = error.message
        setResult({ status: 'error', items: [], error: message })
      }
    }

    loadCourses()
    return function () { controller.abort() }
  }, [refreshNumber])

  function refreshCourses() {
    setRefreshNumber(function (previous) { return previous + 1 })
  }

  return (
    <section aria-labelledby="explore-heading">
      <h2 id="explore-heading">Explore courses</h2>
      <CourseSection headingId="published-courses-heading" title="Published courses"
        description="Browse the courses available from the backend."
        result={result} selectedId={selectedId} onSelect={setSelectedId}
        canOpenDetails={canOpenDetails}
        onLoad={refreshCourses} />
    </section>
  )
}

export default PublicCoursesPage
