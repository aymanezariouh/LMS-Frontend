import CourseSection from './CourseSection.jsx'

function LearnerLayout(props) {
  const user = props.user
  const currentView = props.currentView
  const catalogResult = props.catalogResult
  const enrollmentResult = props.enrollmentResult
  const selectedId = props.selectedId
  const selectionNotice = props.selectionNotice
  const onSelectCourse = props.onSelectCourse
  const onLoadCatalog = props.onLoadCatalog
  const onLoadEnrollments = props.onLoadEnrollments
  return (
    <section aria-labelledby="learner-heading">
      <h2 id="learner-heading">Learner space</h2>
      <p>Welcome, {user.name || 'learner'}.</p>
      <p>Email: {user.email || 'Not provided by the profile API'}</p>
      {currentView === 'catalog' && (
        <CourseSection
          headingId="published-courses-heading"
          title="Published courses"
          description="Published courses loaded from the backend."
          result={catalogResult}
          selectedId={selectedId}
          selectionNotice={selectionNotice}
          onSelect={onSelectCourse}
          onLoad={onLoadCatalog}
        />
      )}
      {currentView === 'my-courses' && (
        <CourseSection
          headingId="my-courses-heading"
          title="My courses"
          description="Courses from your own enrolments. No learner ID is needed."
          result={enrollmentResult}
          selectedId={selectedId}
          selectionNotice={selectionNotice}
          onSelect={onSelectCourse}
          onLoad={onLoadEnrollments}
          canOpenDetails
        />
      )}
    </section>
  )
}

export default LearnerLayout
