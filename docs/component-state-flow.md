# Component and state flow

```text
BrowserRouter -> App: session, routes, three course results, selected course ID, mutation result
|-- LoginForm / RegisterForm: controlled fields -> login or registration request
|-- PublicCoursesPage: automatic public request -> CourseSection -> CourseBrowser
`-- AppShell: server profile, NavLink navigation, logout
    |-- ProfilePage / CourseModules
    |-- ProtectedView(admin/trainer) -> AdminLayout
    |   |-- UserManagement: signed-in profile and disabled learner draft
    |   `-- CourseSection -> CourseBrowser -> CourseDetails
    |                         `-- CourseForm
    `-- ProtectedView(learner) -> LearnerLayout
        `-- CourseSection -> CourseBrowser -> CourseDetails
```

`App` owns the session because both layouts, API requests, navigation, and logout need it. It owns course lists and selected course ID because list/detail and refresh must agree. It passes values down as props. Child clicks call callbacks back up to `App`; for example, CourseBrowser calls `onSelect(id)`, and App stores that ID. The detail panel looks up the selected course in the latest list, so a refresh shows fresh details. If the ID disappears, App clears selection and explains why.

Forms and filters use their own `useState`. A controlled field renders its state value and updates it on change. A failed mutation leaves the form mounted, preserving those values. Course search, category, and status filters are derived from the loaded array during rendering; changing them sends no request. `UserBrowser` can demonstrate the same pattern only against the signed-in profile until a real directory exists.

`Routes` in `App` match `/login`, `/register`, `/courses`, `/profile`, and role-restricted pages. Anyone can open `/courses`; `PublicCoursesPage` requests the catalogue when it opens and shows loading, error, Retry, empty, search, and filter states. Signed-in users see that page inside `AppShell`; guests see login and registration links. `NavLink` changes the URL without reloading the app. Course create and edit forms stay inside the Courses page. Other requests begin in submit, Load/Refresh clicks, or status action clicks. `apiRequest` centralizes URL, JSON, Bearer header, and HTTP errors. A protected `401` calls logout; a `403` shows “Access denied.” and retains the session. The UI hides unauthorized controls, but only the backend can enforce access to an HTTP route. Logout aborts outstanding session requests and clears lists, selection and forms. `sessionStorage` keeps the token and profile through a refresh in the same tab; logout removes them.

The course create form sends the six fields shown in the POST example. The edit form sends only changed title and/or estimated duration, the two fields explicitly shown in the PATCH example. Exact validation and further writable fields remain undocumented. See [backend handover](backend-handover.md).
