import { makeApiError } from './api.js'

export function readCourses(response, key) {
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
