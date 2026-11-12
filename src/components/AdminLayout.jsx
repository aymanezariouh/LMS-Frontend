import UserBrowser from './UserBrowser.jsx'
import CourseBrowser from './CourseBrowser.jsx'

function AdminLayout({ users, courses }) {
  return (
    <section aria-labelledby="admin-heading">
      <h2 id="admin-heading">Admin layout</h2>
      <UserBrowser users={users} />
      <CourseBrowser courses={courses} />
    </section>
  )
}

export default AdminLayout
