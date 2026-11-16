import CourseSection from './CourseSection.jsx'

function LearnerLayout({ currentView, catalogResult, enrollmentResult, selectedId, onSelectCourse, onLoadCatalog, onLoadEnrollments }) {
  return (
    <section aria-labelledby="learner-heading">
      <h2 id="learner-heading">Learner layout</h2>
      {currentView === 'catalog' && (
        <CourseSection
          headingId="published-courses-heading"
          title="Published courses"
          description="Published courses loaded from the backend."
          result={catalogResult}
          selectedId={selectedId}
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
          onSelect={onSelectCourse}
          onLoad={onLoadEnrollments}
        />
      )}
    </section>
  )
}

export default LearnerLayout
