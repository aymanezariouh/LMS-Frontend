import UserManagement from './UserManagement.jsx'
import CourseSection from './CourseSection.jsx'

function AdminLayout(props) {
  const currentView = props.currentView
  const currentUser = props.currentUser
  const courseResult = props.courseResult
  const selectedId = props.selectedId
  const selectionNotice = props.selectionNotice
  const onSelectCourse = props.onSelectCourse
  const onLoadCourses = props.onLoadCourses
  const mutationResult = props.mutationResult
  const onMutateCourse = props.onMutateCourse
  const onResetMutation = props.onResetMutation
  return (
    <section aria-labelledby="admin-heading">
      <h2 id="admin-heading">{props.role === 'trainer' ? 'Trainer space' : 'Admin layout'}</h2>
      {currentView === 'users' && (
        <UserManagement currentUser={currentUser} />
      )}
      {currentView === 'courses' && (
        <CourseSection
          headingId="admin-courses-heading"
          title={props.role === 'trainer' ? 'Trainer courses' : 'Admin courses'}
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
