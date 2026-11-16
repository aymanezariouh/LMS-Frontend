import UserBrowser from './UserBrowser.jsx'
import CourseSection from './CourseSection.jsx'

function AdminLayout({ currentView, users, courseResult, selectedId, onSelectCourse, onLoadCourses }) {
  return (
    <section aria-labelledby="admin-heading">
      <h2 id="admin-heading">Admin layout</h2>
      {currentView === 'users' && (
        <>
          <p>Temporary mock user demonstration. These users are not loaded from the backend.</p>
          <UserBrowser users={users} />
        </>
      )}
      {currentView === 'courses' && (
        <CourseSection
          headingId="admin-courses-heading"
          title="Admin courses"
          description="Loaded from the documented admin and trainer course endpoint. Draft and archived records appear if the server returns them."
          result={courseResult}
          selectedId={selectedId}
          onSelect={onSelectCourse}
          onLoad={onLoadCourses}
        />
      )}
    </section>
  )
}

export default AdminLayout
