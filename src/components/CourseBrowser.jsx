import { useState } from 'react'

function CourseBrowser({ courses }) {
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [selectedId, setSelectedId] = useState(null)

  const filteredCourses = courses.filter((course) =>
    (category === 'all' || course.category === category) &&
    (status === 'all' || course.status === status),
  )
  const selectedCourse = filteredCourses.find((course) => course.id === selectedId)

  return (
    <section aria-labelledby="courses-heading">
      <h3 id="courses-heading">Courses</h3>
      <p>
        <label htmlFor="course-category">Category</label>{' '}
        <select
          id="course-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="all">All categories</option>
          <option value="development">Development</option>
          <option value="design">Design</option>
          <option value="business">Business</option>
        </select>{' '}
        <label htmlFor="course-status">Status</label>{' '}
        <select
          id="course-status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </p>
      {filteredCourses.length === 0 ? (
        <p>No courses match these filters.</p>
      ) : (
        <ul>
          {filteredCourses.map((course) => (
            <li key={course.id}>
              <button
                type="button"
                aria-pressed={selectedId === course.id}
                onClick={() => setSelectedId(course.id)}
              >
                {course.title}
              </button>{' '}
              ({course.category}, {course.status})
            </li>
          ))}
        </ul>
      )}
      {selectedCourse && (
        <section aria-labelledby="course-details-heading">
          <h4 id="course-details-heading">Course details</h4>
          <dl>
            <dt>Title</dt><dd>{selectedCourse.title}</dd>
            <dt>Category</dt><dd>{selectedCourse.category}</dd>
            <dt>Status</dt><dd>{selectedCourse.status}</dd>
            <dt>Description</dt><dd>{selectedCourse.description}</dd>
          </dl>
        </section>
      )}
    </section>
  )
}

export default CourseBrowser
