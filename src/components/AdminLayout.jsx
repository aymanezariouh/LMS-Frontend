import UserManagement from './UserManagement.jsx'
import CourseSection from './CourseSection.jsx'

function AdminLayout({ currentView, currentUser, courseResult, selectedId, selectionNotice, onSelectCourse,
  onLoadCourses, mutationResult, onMutateCourse, onResetMutation }) {
  return (
    <section aria-labelledby="admin-heading">
      <h2 id="admin-heading">Admin layout</h2>
      {currentView === 'users' && (
        <UserManagement currentUser={currentUser} />
      )}
      {currentView === 'courses' && (
        <CourseSection
          headingId="admin-courses-heading"
          title="Admin courses"
          description="Loaded from the documented admin and trainer course endpoint. Draft and archived records appear if the server returns them."
          result={courseResult}
          selectedId={selectedId}
          selectionNotice={selectionNotice}
          onSelect={onSelectCourse}
          onLoad={onLoadCourses}
          canManage
          mutationResult={mutationResult}
          onMutate={onMutateCourse}
          onResetMutation={onResetMutation}
        />
      )}
    </section>
  )
}

export default AdminLayout
