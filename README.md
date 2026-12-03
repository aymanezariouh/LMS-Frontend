# EduLearn LMS frontend

New to the code? Start with the [beginner code guide](docs/beginner-code-guide.md).

React/Vite frontend for EduLearn. It has Admin, Trainer, and Learner course areas, a public course catalogue, registration, login, a profile page, dashboards, learner enrollment actions, and Admin user management. The interface uses semantic HTML and minimal responsive CSS. The original brief is mapped in the [requirements checklist](docs/requirements-checklist.md). The user clarified the delivery deadline as **Saturday**; the original planning documents disagree.

## Install and run

Use Node.js `^20.19.0` or `>=22.12.0` and npm. Copy [.env.example](.env.example) to `.env`; it sets `VITE_API_BASE_URL=http://13.48.171.128/api`. Then run:

```sh
npm install
npm run dev
```

Open the local HTTP URL Vite prints. Restart Vite after changing `.env`. The backend origin currently uses HTTP; an HTTPS frontend would face mixed-content blocking and credentials need HTTPS for production. Never put a password or token in `.env` or commit one. No accounts or secrets are included.

```sh
npm run lint
npm run test
npm run build
npm run preview
```

`npm run test` uses isolated mocked HTTP responses in jsdom. It never calls the shared backend. `preview` serves a local build; it is not deployment.

## API contract used

The [saved OpenAPI](docs/openapi.json) was compared with the embedded specification in the [live Swagger UI](http://13.48.171.128/api-docs/) on 2026-11-17; they are semantically identical. `src/services/api.js` adds the base URL, JSON handling, HTTP errors, and `Authorization: Bearer <token>` for protected calls. The table shows full paths; the code passes the suffix after `/api`.

| Method and path | Request | Response read | Purpose |
| --- | --- | --- | --- |
| `POST /api/auth/login` | `{ email, password }` | `token` | Login. A live response previously returned only a user ID inside `data.user`. |
| `POST /api/auth/register` | `{ name, email, password }` | Success or server error | Create a learner account. |
| `GET /api/profiles/me` | Bearer | `data.user` with role, name, email, account status | Server-certified identity and role. |
| `GET /api/trainer/Courses` | Bearer | `data.courses[]` | Admin courses; documented capital `C`. |
| `GET /api/courses` | No token | `data.courses[]` | Published catalogue. |
| `GET /api/enrollments/me` | Bearer | `data.enrollments[]` with populated `course` | Current learner's courses. |
| `GET /api/courses/{id}` | No token | `data.course` | Learner course details. |
| `GET /api/courses/{courseId}/modules` | No token | `data.modules[]` | Published modules after enrollment. |
| `POST /api/enrollments/courses/{courseId}/enroll` | Bearer | `data.enrollment` | Enroll in a course. |
| `PATCH /api/enrollments/{id}/cancel` | Bearer | `data.enrollment` | Cancel an enrollment. |
| `GET /api/trainer/statistics` | Bearer | `data` | Trainer dashboard. |
| `POST /api/courses` | Bearer; title, description, objectives, level, category, estimatedDuration | `data.course` | Create draft. |
| `PATCH /api/courses/{id}` | Bearer; changed title and/or estimatedDuration | `data.course` | Edit documented example fields. |
| `PATCH /api/courses/{id}/publish` | Bearer; no body | `data.course` | Publish draft after confirmation. |
| `PATCH /api/courses/{id}/unpublish` | Bearer; no body | `data.course` | Return published course to draft after confirmation. |
| `PATCH /api/courses/{id}/archived` | Bearer; no body | `data.course` | Archive after confirmation. |

The dashboard also calls `GET /api/admin/statistics`. Admin user management calls `GET` and `POST /api/admin/users` and `PATCH /api/admin/users/{id}`. These paths are present in the comparison frontend but absent from this repository's saved OpenAPI snapshot. Their backend behavior remains unverified here; the UI shows server errors if unavailable.

Success payloads have a `success` flag and a `data` object in the published examples. The API service surfaces server error messages when present. On a protected `401`, App clears the session and private data. On `403`, it keeps the session and shows “Access denied.” A hidden UI control is not backend authorization; direct HTTP evidence is still required.

## Components and state

```text
App: session, React Router routes, course results, selection, mutation result
|-- LoginForm / RegisterForm: controlled credentials and registration
|-- PublicCoursesPage: guest and signed-in catalogue, automatic load, search, filters, retry
`-- AppShell: NavLink navigation; logout -> onLogout
    |-- ProfilePage, CourseModules, DashboardPage, and LearnerCoursePage
    |-- ProtectedView -> AdminLayout (Admin or Trainer)
    |   |-- UserManagement -> Admin user list, creation, role and status changes
    |   `-- CourseSection -> CourseBrowser -> CourseDetails; CourseForm
    `-- ProtectedView -> LearnerLayout
        `-- CourseSection -> CourseBrowser -> CourseDetails
```

The token and server profile live in `App` state and in `sessionStorage`, so a refresh in the same browser tab keeps the session. Closing the tab or logging out clears it. `BrowserRouter` in `src/main.jsx` and `Routes` in `src/App.jsx` match URLs to pages; the navigation uses `NavLink`. Anyone can open `/courses`; its catalogue loads automatically and can be refreshed. The dashboard, Admin user list, and learner course details also load on opening their routes. Course create and edit forms still open within the Courses page. `App` owns private lists and selected course IDs so a refresh can reconcile selection against fresh server data. Props carry data down; callbacks carry clicks back up. Form fields and local filters use `useState`; filtered arrays are calculated during rendering. Logout aborts pending requests and clears all private state. See [component and state flow](docs/component-state-flow.md) for a beginner-friendly walk-through.

## Delivery status

Implemented: controlled registration and login, saved session, server profile role, Admin/Trainer/Learner navigation, profile page, React Router navigation, protected views, logout, managed course list, guest-accessible published catalogue, own enrolments, course details with enrollment and cancellation, trainer/admin dashboard pages, Admin user actions, search and filters, selection/details, create/edit draft course, publish/unpublish/archive with confirmation, loading/error/Retry, and simple responsive layout. The learner-only `/courses/modules` page is still a placeholder. Course field validation is provisional because the API publishes examples rather than formal writable-field schemas.

The Admin Users page now requests a directory and offers create, role, and status actions. The saved API snapshot lacks these routes and the Admin statistics route; [backend handover](docs/backend-handover.md) describes the earlier contract gap. Successful authenticated flows, backend authorization, shared-data mutations, suspended-account behavior, and direct 403 evidence remain unverified without designated accounts and authorization. A passing build or mocked test does not prove them.

Use the [manual test plan](docs/manual-tests.md) and [demo guide](docs/demo-guide.md). Low-fidelity [desktop](docs/wireframes/desktop.html) and [mobile](docs/wireframes/mobile.html) wireframes distinguish supported and blocked functionality. The original brief asks for Figma links or captures; these HTML artifacts are local sketches, so exported captures may still be needed for the hand-in format. Nothing in this repository submits or deploys the assignment.
