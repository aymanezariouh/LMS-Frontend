import { useState } from 'react'
import CourseDetails from './CourseDetails.jsx'

function trainerFromCourse(course) {
  const trainer = course.trainer
  if (typeof trainer === 'string' && trainer.trim()) return trainer
  if (trainer && typeof trainer === 'object' && !Array.isArray(trainer)) {
    for (const value of [trainer.name, trainer.email, trainer._id, trainer.id]) {
      if (typeof value === 'string' && value.trim()) return value
    }
  }
  return 'Not provided by API'
}

function CourseBrowser({ courses, selectedId, onSelect, pending, onEdit, onPublish, onUnpublish, onArchive }) {
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')

  const categories = [...new Set(courses.map((course) => course.category).filter(Boolean))].sort()
  const statuses = [...new Set(courses.map((course) => course.status).filter(Boolean))].sort()

  // The request supplied courses; these filters only change the local display.
  const filteredCourses = courses.filter((course) =>
    (category === 'all' || course.category === category) &&
    (status === 'all' || course.status === status),
  )
  const selectedCourse = courses.find((course) => course.listId === selectedId)
  const selectionOutsideFilters = selectedCourse && !filteredCourses.some((course) => course.listId === selectedId)

  return (
    <>
      {courses.length > 0 && (
        <p>
          <label htmlFor="course-category">Category</label>{' '}
          <select
            id="course-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>{' '}
          <label htmlFor="course-status">Status</label>{' '}
          <select
            id="course-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">All statuses</option>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </p>
      )}
      {courses.length === 0 ? (
        <p role="status">No courses were returned.</p>
      ) : filteredCourses.length === 0 ? (
        <p role="status">No courses match these filters.</p>
      ) : (
        <ul>
          {filteredCourses.map((course) => (
            <li key={course.listId}>
              <button
                type="button"
                aria-pressed={selectedId === course.listId}
                onClick={() => onSelect(course.listId)}
              >
                {course.title}
              </button>{' '}
              ({course.category || 'category unavailable'}, {course.level || 'level unavailable'}, {course.status || 'status unavailable'}, assigned trainer: {trainerFromCourse(course)})
              {course.enrollmentStatus && `, enrollment: ${course.enrollmentStatus}`}
            </li>
          ))}
        </ul>
      )}
      {selectedCourse && (
        <>
          {selectionOutsideFilters && <p role="status">The selected course is outside the current filters.</p>}
          <CourseDetails course={selectedCourse} trainer={trainerFromCourse(selectedCourse)} pending={pending} onEdit={onEdit}
            onPublish={onPublish} onUnpublish={onUnpublish} onArchive={onArchive} />
        </>
      )}
    </>
  )
}

export default CourseBrowser
