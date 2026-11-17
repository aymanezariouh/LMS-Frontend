function CourseDetails({ course, trainer, pending, onEdit, onPublish, onUnpublish, onArchive }) {
  return (
    <section aria-labelledby="course-details-heading">
      <h4 id="course-details-heading">Course details</h4>
      <dl>
        <dt>Title</dt><dd>{course.title}</dd>
        <dt>Description</dt><dd>{course.description || 'Not provided'}</dd>
        <dt>Category</dt><dd>{course.category || 'Not provided'}</dd>
        <dt>Status</dt><dd>{course.status || 'Not provided'}</dd>
        <dt>Assigned trainer</dt><dd>{trainer}</dd>
        {course.level && <><dt>Level</dt><dd>{course.level}</dd></>}
        {course.estimatedDuration != null && (
          <><dt>Estimated duration</dt><dd>{course.estimatedDuration} minutes</dd></>
        )}
        {Array.isArray(course.objectives) && course.objectives.length > 0 && (
          <>
            <dt>Objectives</dt>
            <dd>{course.objectives.join('; ')}</dd>
          </>
        )}
        {course.enrollmentStatus && <><dt>Enrollment status</dt><dd>{course.enrollmentStatus}</dd></>}
        {course.enrolledAt && <><dt>Enrolled at</dt><dd>{course.enrolledAt}</dd></>}
      </dl>
      {onEdit && (
        <p>
          <button type="button" disabled={pending} onClick={() => onEdit(course)}>Edit course</button>{' '}
          {course.status === 'draft' && (
            <button type="button" disabled={pending} onClick={() => onPublish(course)}>
              Publish course
            </button>
          )}{' '}
          {course.status === 'published' && (
            <button type="button" disabled={pending} onClick={() => onUnpublish(course)}>
              Unpublish course
            </button>
          )}{' '}
          {course.status !== 'archived' && (
            <button type="button" disabled={pending} onClick={() => onArchive(course)}>
              Archive course
            </button>
          )}
        </p>
      )}
    </section>
  )
}

export default CourseDetails
