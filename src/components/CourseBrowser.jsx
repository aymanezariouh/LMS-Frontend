import { useState } from 'react'
import { Link } from 'react-router'
import CourseDetails from './CourseDetails.jsx'

function trainerFromCourse(course) {
  const trainer = course.trainer
  if (typeof trainer === 'string' && trainer.trim()) return trainer
  if (trainer && typeof trainer === 'object' && !Array.isArray(trainer)) {
    if (typeof trainer.name === 'string' && trainer.name.trim()) return trainer.name
    if (typeof trainer.email === 'string' && trainer.email.trim()) return trainer.email
    if (typeof trainer._id === 'string' && trainer._id.trim()) return trainer._id
    if (typeof trainer.id === 'string' && trainer.id.trim()) return trainer.id
  }
  return 'Not provided by API'
}

function CourseBrowser(props) {
  const courses = props.courses
  const selectedId = props.selectedId
  const onSelect = props.onSelect
  const pending = props.pending
  const onEdit = props.onEdit
  const onPublish = props.onPublish
  const onUnpublish = props.onUnpublish
  const onArchive = props.onArchive
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')

  const categories = []
  const statuses = []
  const filteredCourses = []
  let selectedCourse = null
  let selectedIsVisible = false
  const searchTerm = search.trim().toLowerCase()

  // A plain loop collects filter choices, visible courses, and the selection.
  for (const course of courses) {
    if (course.category && !categories.includes(course.category)) categories.push(course.category)
    if (course.status && !statuses.includes(course.status)) statuses.push(course.status)
    if (course.listId === selectedId) selectedCourse = course

    let searchableText = course.title
    if (course.description) searchableText += ' ' + course.description
    if (course.category) searchableText += ' ' + course.category
    const matchesSearch = searchableText.toLowerCase().includes(searchTerm)
    const matchesCategory = category === 'all' || course.category === category
    const matchesStatus = status === 'all' || course.status === status
    if (matchesSearch && matchesCategory && matchesStatus) {
      filteredCourses.push(course)
      if (course.listId === selectedId) selectedIsVisible = true
    }
  }
  categories.sort()
  statuses.sort()
  const selectionOutsideFilters = selectedCourse !== null && !selectedIsVisible

  function changeCategory(event) { setCategory(event.target.value) }
  function changeStatus(event) { setStatus(event.target.value) }
  function selectCourse(event) { onSelect(event.currentTarget.value) }

  const categoryOptions = []
  for (const item of categories) {
    categoryOptions.push(<option key={item} value={item}>{item}</option>)
  }
  const statusOptions = []
  for (const item of statuses) {
    statusOptions.push(<option key={item} value={item}>{item}</option>)
  }
  const courseItems = []
  for (const course of filteredCourses) {
    courseItems.push(
      <li key={course.listId}>
        <button type="button" value={course.listId}
          aria-pressed={selectedId === course.listId} onClick={selectCourse}>
          {course.title}
        </button>{' '}
        {props.canOpenDetails && <><Link to={'/courses/' + encodeURIComponent(course.listId)}>View details</Link>{' '}</>}
        ({course.category || 'category unavailable'}, {course.level || 'level unavailable'},
        {' '}{course.status || 'status unavailable'}, assigned trainer: {trainerFromCourse(course)})
        {course.enrollmentStatus && ', enrollment: ' + course.enrollmentStatus}
      </li>,
    )
  }
  let courseList = <ul>{courseItems}</ul>
  if (courses.length === 0) {
    courseList = <p role="status">No courses were returned.</p>
  } else if (filteredCourses.length === 0) {
    courseList = <p role="status">No courses match these filters.</p>
  }

  return (
    <>
      {courses.length > 0 && (
        <>
          <p><label htmlFor="course-search">Search courses</label>{' '}
            <input id="course-search" type="search" value={search}
              onChange={(event) => setSearch(event.target.value)} /></p>
          <p>
            <label htmlFor="course-category">Category</label>{' '}
            <select
              id="course-category"
              value={category}
              onChange={changeCategory}
            >
              <option value="all">All categories</option>
              {categoryOptions}
            </select>{' '}
            <label htmlFor="course-status">Status</label>{' '}
            <select
              id="course-status"
              value={status}
              onChange={changeStatus}
            >
              <option value="all">All statuses</option>
              {statusOptions}
            </select>
          </p>
        </>
      )}
      {courseList}
      {selectedCourse && (
        <>
          {selectionOutsideFilters && <p role="status">The selected course is outside the current filters.</p>}
          {props.canOpenDetails && <p><Link to={'/courses/' + encodeURIComponent(selectedCourse.listId)}>
            View course and enrollment
          </Link></p>}
          <CourseDetails course={selectedCourse} trainer={trainerFromCourse(selectedCourse)} pending={pending} onEdit={onEdit}
            onPublish={onPublish} onUnpublish={onUnpublish} onArchive={onArchive} />
        </>
      )}
    </>
  )
}

export default CourseBrowser
