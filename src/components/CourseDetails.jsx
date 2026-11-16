function CourseDetails({ course }) {
  return (
    <section aria-labelledby="course-details-heading">
      <h4 id="course-details-heading">Course details</h4>
      <dl>
        <dt>Title</dt><dd>{course.title}</dd>
        <dt>Description</dt><dd>{course.description || 'Not provided'}</dd>
        <dt>Category</dt><dd>{course.category || 'Not provided'}</dd>
        <dt>Status</dt><dd>{course.status || 'Not provided'}</dd>
        {course.level && <><dt>Level</dt><dd>{course.level}</dd></>}
        {course.enrollmentStatus && <><dt>Enrollment status</dt><dd>{course.enrollmentStatus}</dd></>}
        {course.enrolledAt && <><dt>Enrolled at</dt><dd>{course.enrolledAt}</dd></>}
      </dl>
    </section>
  )
}

export default CourseDetails
