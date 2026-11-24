const paths = {
  login: '/login',
  register: '/register',
  profile: '/profile',
  users: '/admin/users',
  courses: '/admin/courses',
  catalog: '/courses',
  'my-courses': '/enrollments/my',
  modules: '/courses/modules',
}

export function pathForView(view) {
  return paths[view] || '/login'
}

export function viewFromPath(pathname) {
  for (const [view, path] of Object.entries(paths)) {
    if (path === pathname) return view
  }
  return 'login'
}
